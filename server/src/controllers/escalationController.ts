import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { EscalationService } from '../services/escalationService';
import { AssignmentService } from '../services/assignmentService';
import { ExtensionService } from '../services/extensionService';
import { sendSuccess, sendError } from '../utils/response';

export class EscalationController {
  /**
   * Retrieves overdue or escalated complaints across the city or department.
   */
  static async getOverdueComplaints(req: Request, res: Response) {
    try {
      const { departmentId, severity, status, ward } = req.query;
      const now = new Date();

      const where: any = {
        status: { in: ['submitted', 'verified', 'assigned', 'in_progress', 'under_review', 'reopened'] },
        OR: [
          { isEscalated: true },
          { slaResolutionDeadline: { lte: now } },
          { slaNextEscalationDeadline: { lte: now } },
        ],
      };

      if (departmentId) where.departmentId = String(departmentId);
      if (severity) where.severity = String(severity);
      if (status) where.status = String(status);
      if (ward) where.ward = String(ward);

      const complaints = await prisma.problem.findMany({
        where,
        include: {
          assignedWorker: {
            select: { id: true, name: true, phone: true, roleLabel: true, designation: true },
          },
          escalatedToUser: {
            select: { id: true, name: true, phone: true, roleLabel: true, designation: true },
          },
          department: true,
          escalations: {
            orderBy: { escalatedAt: 'desc' },
            take: 3,
          },
        },
        orderBy: [{ severity: 'desc' }, { slaResolutionDeadline: 'asc' }],
      });

      return sendSuccess(res, complaints);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to fetch overdue complaints', 500);
    }
  }

  /**
   * Consolidated supervisor & department officer dashboard data.
   */
  static async getSupervisorDashboard(req: Request, res: Response) {
    try {
      const user = req.user!;
      const now = new Date();

      // 1. Find direct subordinates (workers reporting to this supervisor)
      const teamMembers = await prisma.user.findMany({
        where: {
          supervisorId: user.id,
          accountStatus: 'active',
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          roleLabel: true,
          ward: true,
          designation: true,
          workerProfile: {
            select: { currentWorkload: true },
          },
          _count: {
            select: {
              problemsAssigned: {
                where: { status: { in: ['assigned', 'in_progress', 'under_review'] } },
              },
            },
          },
        },
      });

      const subordinateIds = teamMembers.map((m) => m.id);

      // 2. Fetch complaints directly escalated to this officer OR assigned to subordinates
      const escalatedToMe = await prisma.problem.findMany({
        where: {
          OR: [
            { escalatedToUserId: user.id },
            {
              assignedWorkerId: { in: subordinateIds },
              isEscalated: true,
            },
          ],
          status: { in: ['assigned', 'in_progress', 'under_review', 'verified'] },
        },
        include: {
          assignedWorker: {
            select: { id: true, name: true, phone: true, roleLabel: true, designation: true },
          },
          escalatedToUser: {
            select: { id: true, name: true, roleLabel: true },
          },
          department: true,
          escalations: {
            orderBy: { escalatedAt: 'desc' },
            take: 2,
          },
        },
        orderBy: [{ severity: 'desc' }, { slaResolutionDeadline: 'asc' }],
      });

      // 3. Fetch team's overall active complaints
      const teamComplaints = await prisma.problem.findMany({
        where: {
          assignedWorkerId: { in: subordinateIds },
          status: { in: ['assigned', 'in_progress', 'under_review'] },
        },
        include: {
          assignedWorker: {
            select: { id: true, name: true, phone: true, roleLabel: true },
          },
          department: true,
        },
        orderBy: { slaResolutionDeadline: 'asc' },
        take: 30,
      });

      // 4. Pending extension requests
      const pendingExtensions = await ExtensionService.listRequests({
        supervisorId: user.id,
        status: 'pending',
      });

      // 5. Calculate summary metrics
      const breachedCount = teamComplaints.filter(
        (c) => c.slaResolutionDeadline && new Date(c.slaResolutionDeadline) < now
      ).length;

      const metrics = {
        totalTeamMembers: teamMembers.length,
        activeWorkOrders: teamComplaints.length,
        escalatedTicketsCount: escalatedToMe.length,
        breachedTicketsCount: breachedCount,
        pendingExtensionsCount: pendingExtensions.length,
      };

      return sendSuccess(res, {
        metrics,
        teamMembers,
        escalatedToMe,
        teamComplaints,
        pendingExtensions,
      });
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to fetch supervisor dashboard', 500);
    }
  }

  /**
   * Run background scan to process any overdue escalation timers.
   */
  static async triggerOverdueCheck(req: Request, res: Response) {
    try {
      const result = await EscalationService.checkAndProcessEscalations();
      return sendSuccess(res, result, `Processed ${result.processedCount} overdue escalations`);
    } catch (err: any) {
      return sendError(res, err.message || 'Escalation check failed', 500);
    }
  }

  /**
   * Emergency immediate escalation for critical public hazard.
   */
  static async emergencyEscalate(req: Request, res: Response) {
    try {
      const { problemId, reason } = req.body;
      if (!problemId || !reason) {
        return sendError(res, 'Problem ID and reason are required', 400);
      }

      const updated = await EscalationService.escalateEmergency(problemId, reason, req.user!);
      return sendSuccess(res, updated, 'Emergency escalation broadcast dispatched');
    } catch (err: any) {
      return sendError(res, err.message || 'Emergency escalation failed', 500);
    }
  }

  /**
   * Pauses SLA countdown for verified ground condition (e.g., site inaccessible).
   */
  static async pauseSla(req: Request, res: Response) {
    try {
      const { problemId, reason } = req.body;
      if (!problemId || !reason) {
        return sendError(res, 'Problem ID and reason are required', 400);
      }

      const updated = await EscalationService.pauseSla(problemId, reason, req.user!);
      return sendSuccess(res, updated, 'SLA timer paused successfully');
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to pause SLA', 500);
    }
  }

  /**
   * Resumes paused SLA countdown and extends deadline by paused duration.
   */
  static async resumeSla(req: Request, res: Response) {
    try {
      const { problemId } = req.body;
      if (!problemId) {
        return sendError(res, 'Problem ID is required', 400);
      }

      const updated = await EscalationService.resumeSla(problemId, req.user!);
      return sendSuccess(res, updated, 'SLA timer resumed successfully');
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to resume SLA', 500);
    }
  }

  /**
   * Assigns or reassigns a complaint to a specific technician.
   */
  static async assignTicket(req: Request, res: Response) {
    try {
      const { problemId, workerId, reason } = req.body;
      if (!problemId || !workerId) {
        return sendError(res, 'Problem ID and Worker ID are required', 400);
      }

      const updated = await AssignmentService.assignComplaintManually(
        problemId,
        workerId,
        req.user!,
        reason
      );
      return sendSuccess(res, updated, 'Work order assigned successfully');
    } catch (err: any) {
      return sendError(res, err.message || 'Assignment failed', 500);
    }
  }

  /**
   * Lists extension requests with optional filtering.
   */
  static async listExtensions(req: Request, res: Response) {
    try {
      const { problemId, status, departmentId } = req.query;
      const user = req.user!;

      const filter: any = {};
      if (problemId) filter.problemId = String(problemId);
      if (status) filter.status = String(status);
      if (departmentId) filter.departmentId = String(departmentId);

      // If user is a worker, limit to their requests
      if (user.role.startsWith('worker_') || user.role === 'worker') {
        filter.workerId = user.id;
      }

      const list = await ExtensionService.listRequests(filter);
      return sendSuccess(res, list);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to list extension requests', 500);
    }
  }

  /**
   * Worker requests an extension on SLA resolution time.
   */
  static async requestExtension(req: Request, res: Response) {
    try {
      const { problemId, requestedHours, reason } = req.body;
      if (!problemId || !requestedHours || !reason) {
        return sendError(res, 'Problem ID, requestedHours, and reason are required', 400);
      }

      const request = await ExtensionService.requestExtension(
        problemId,
        req.user!.id,
        Number(requestedHours),
        reason
      );

      return sendSuccess(res, request, 'Extension request submitted for supervisor approval', 201);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to submit extension request', 500);
    }
  }

  /**
   * Supervisor or officer reviews (approves/rejects) an extension request.
   */
  static async reviewExtension(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status, reviewNotes } = req.body;

      if (!['approved', 'rejected'].includes(status)) {
        return sendError(res, "Status must be 'approved' or 'rejected'", 400);
      }

      const updated = await ExtensionService.reviewExtension(
        id,
        req.user!,
        status,
        reviewNotes
      );

      return sendSuccess(res, updated, `Extension request ${status}`);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to review extension request', 500);
    }
  }
}
