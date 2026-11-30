import { prisma } from '../config/prisma';
import { NotificationService } from './notificationService';

export class ExtensionService {
  /**
   * Worker submits a request for additional SLA time.
   */
  static async requestExtension(
    problemId: string,
    workerId: string,
    requestedHours: number,
    reason: string
  ): Promise<any> {
    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
      include: {
        assignedWorker: { include: { designation: true } },
      },
    });

    if (!problem) throw new Error('Problem not found');
    if (problem.assignedWorkerId !== workerId) {
      throw new Error('Only the assigned worker can request an extension');
    }

    if (requestedHours < 1 || requestedHours > 168) {
      throw new Error('Requested hours must be between 1 and 168 (7 days)');
    }

    // Check if an extension request is already pending
    const existingPending = await prisma.extensionRequest.findFirst({
      where: {
        problemId,
        workerId,
        status: 'pending',
      },
    });

    if (existingPending) {
      throw new Error('An extension request is already pending review for this ticket');
    }

    const request = await prisma.extensionRequest.create({
      data: {
        problemId,
        workerId,
        requestedHours,
        reason,
        status: 'pending',
      },
      include: {
        worker: true,
        problem: true,
      },
    });

    // Add timeline record
    await prisma.problemStatusHistory.create({
      data: {
        problemId,
        status: problem.status,
        title: `Extension Requested (+${requestedHours} Hours)`,
        description: `Field technician ${problem.assignedWorker?.name} requested a ${requestedHours}-hour SLA extension. Reason: "${reason}". Pending supervisor authorization.`,
        actorRole: problem.assignedWorker?.roleLabel || 'Field Worker',
        actorName: problem.assignedWorker?.name || 'Worker',
        actorUserId: workerId,
      },
    });

    // Identify supervisor to notify
    let recipientId = problem.assignedWorker?.supervisorId;
    if (!recipientId) {
      // Find a supervisor or officer in the same department
      const supervisor = await prisma.user.findFirst({
        where: {
          accountStatus: 'active',
          role: { in: ['worker', 'officer', 'dept_admin'] },
          OR: [
            { designation: { canApproveExtensions: true } },
            { designation: { level: { gte: 3 } } },
          ],
          departmentId: problem.departmentId,
        },
      });
      recipientId = supervisor?.id;
    }

    if (recipientId) {
      await NotificationService.send({
        userId: recipientId,
        type: 'extension_request',
        title: `Extension Request: Ticket #${problem.ticketNumber}`,
        message: `${problem.assignedWorker?.name} requested +${requestedHours}h SLA extension. Reason: ${reason}`,
        priority: 'high',
        targetUrl: `/reports/${problem.id}`,
        metadata: { extensionRequestId: request.id, problemId },
      });
    }

    return request;
  }

  /**
   * Supervisor or officer reviews (approves / rejects) an extension request.
   */
  static async reviewExtension(
    requestId: string,
    reviewerUser: any,
    status: 'approved' | 'rejected',
    reviewNotes?: string
  ): Promise<any> {
    const request = await prisma.extensionRequest.findUnique({
      where: { id: requestId },
      include: {
        problem: true,
        worker: true,
      },
    });

    if (!request) throw new Error('Extension request not found');
    if (request.status !== 'pending') {
      throw new Error(`Extension request has already been ${request.status}`);
    }

    const now = new Date();
    const updatedRequest = await prisma.extensionRequest.update({
      where: { id: requestId },
      data: {
        status,
        reviewerRemarks: reviewNotes,
        reviewedByUserId: reviewerUser.id,
        reviewedAt: now,
      },
    });

    const problem = request.problem;

    if (status === 'approved') {
      const addedMs = request.requestedHours * 60 * 60 * 1000;
      const currentRes = problem.slaResolutionDeadline
        ? new Date(problem.slaResolutionDeadline).getTime()
        : now.getTime();
      const currentEsc = problem.slaNextEscalationDeadline
        ? new Date(problem.slaNextEscalationDeadline).getTime()
        : now.getTime();

      const newResDeadline = new Date(Math.max(currentRes, now.getTime()) + addedMs);
      const newEscDeadline = new Date(Math.max(currentEsc, now.getTime()) + addedMs);

      await prisma.problem.update({
        where: { id: problem.id },
        data: {
          slaResolutionDeadline: newResDeadline,
          slaNextEscalationDeadline: newEscDeadline,
        },
      });

      // Status history
      await prisma.problemStatusHistory.create({
        data: {
          problemId: problem.id,
          status: problem.status,
          title: `SLA Extension Approved (+${request.requestedHours}h)`,
          description: `Supervisor ${reviewerUser.name} (${reviewerUser.roleLabel || 'Supervisor'}) approved the extension. New SLA deadline: ${newResDeadline.toISOString()}. ${reviewNotes ? `Notes: "${reviewNotes}"` : ''}`,
          actorRole: reviewerUser.roleLabel || reviewerUser.role,
          actorName: reviewerUser.name,
          actorUserId: reviewerUser.id,
        },
      });

      // Notify worker
      await NotificationService.send({
        userId: request.workerId,
        type: 'extension_approved',
        title: `✅ Extension Approved: Ticket #${problem.ticketNumber}`,
        message: `Your request for +${request.requestedHours}h extension was approved. New deadline: ${newResDeadline.toLocaleString()}`,
        priority: 'normal',
        targetUrl: `/reports/${problem.id}`,
      });
    } else {
      // Rejected
      await prisma.problemStatusHistory.create({
        data: {
          problemId: problem.id,
          status: problem.status,
          title: 'SLA Extension Request Rejected',
          description: `Supervisor ${reviewerUser.name} rejected the extension request. ${reviewNotes ? `Reason: "${reviewNotes}"` : ''}`,
          actorRole: reviewerUser.roleLabel || reviewerUser.role,
          actorName: reviewerUser.name,
          actorUserId: reviewerUser.id,
        },
      });

      // Notify worker
      await NotificationService.send({
        userId: request.workerId,
        type: 'extension_rejected',
        title: `❌ Extension Rejected: Ticket #${problem.ticketNumber}`,
        message: `Your extension request was rejected. ${reviewNotes ? `Feedback: "${reviewNotes}"` : 'Please complete work according to current SLA.'}`,
        priority: 'high',
        targetUrl: `/reports/${problem.id}`,
      });
    }

    return updatedRequest;
  }

  /**
   * Lists extension requests for a supervisor's team, department, or specific problem.
   */
  static async listRequests(filter: {
    problemId?: string;
    workerId?: string;
    status?: string;
    supervisorId?: string;
    departmentId?: string;
  }): Promise<any[]> {
    const where: any = {};
    if (filter.problemId) where.problemId = filter.problemId;
    if (filter.workerId) where.workerId = filter.workerId;
    if (filter.status) where.status = filter.status;

    if (filter.supervisorId) {
      where.worker = {
        supervisorId: filter.supervisorId,
      };
    } else if (filter.departmentId) {
      where.problem = {
        departmentId: filter.departmentId,
      };
    }

    return prisma.extensionRequest.findMany({
      where,
      include: {
        worker: {
          select: {
            id: true,
            name: true,
            email: true,
            roleLabel: true,
            designation: true,
          },
        },
        problem: {
          select: {
            id: true,
            ticketNumber: true,
            title: true,
            category: true,
            severity: true,
            status: true,
            ward: true,
            slaResolutionDeadline: true,
          },
        },
        reviewedBy: {
          select: {
            id: true,
            name: true,
            roleLabel: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
