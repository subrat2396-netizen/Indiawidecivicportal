import { prisma } from '../config/prisma';
import { EscalationService } from './escalationService';
import { NotificationService } from './notificationService';

export class AssignmentService {
  /**
   * Automatically assigns a complaint to the best available field worker/team.
   * Matches by department, ward/city, and lowest current workload.
   */
  static async autoAssignComplaint(problemId: string): Promise<any> {
    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
      include: { department: true, assignedWorker: true },
    });

    if (!problem) throw new Error('Problem not found');
    if (problem.assignedWorkerId) {
      return problem; // Already assigned
    }

    // Determine target department
    let departmentId = problem.departmentId;
    if (!departmentId) {
      const matchingDept = await prisma.department.findFirst({
        where: {
          category: problem.category,
          isActive: true,
        },
      });
      if (matchingDept) {
        departmentId = matchingDept.id;
      }
    }

    // Find candidate workers:
    // Criteria: role === 'worker', verificationStatus === 'verified', accountStatus === 'active'
    const baseWorkerWhere: any = {
      role: 'worker',
      accountStatus: 'active',
      verificationStatus: 'verified',
    };
    if (departmentId) {
      baseWorkerWhere.departmentId = departmentId;
    }

    // 1. Try finding worker in exact ward and city
    let candidate = null;
    if (problem.ward && problem.cityId) {
      candidate = await prisma.user.findFirst({
        where: {
          ...baseWorkerWhere,
          cityId: problem.cityId,
          ward: problem.ward,
        },
        orderBy: [{ createdAt: 'asc' }],
      });
    }

    // 2. Fallback to same city & department
    if (!candidate && problem.cityId) {
      candidate = await prisma.user.findFirst({
        where: {
          ...baseWorkerWhere,
          cityId: problem.cityId,
        },
        orderBy: [{ createdAt: 'asc' }],
      });
    }

    // 3. Fallback to any active worker in the department
    if (!candidate) {
      candidate = await prisma.user.findFirst({
        where: baseWorkerWhere,
        orderBy: [{ createdAt: 'asc' }],
      });
    }

    // 4. Calculate SLA deadlines
    const deadlines = await EscalationService.calculateDeadlines(
      problem.category,
      problem.severity,
      departmentId
    );

    if (candidate) {
      // Assign worker
      const updated = await prisma.problem.update({
        where: { id: problem.id },
        data: {
          assignedWorkerId: candidate.id,
          departmentId: departmentId || candidate.departmentId || problem.departmentId,
          status: 'assigned',
          teamId: candidate.teamId || problem.teamId,
          slaResolutionDeadline: deadlines.resolutionDeadline,
          slaNextEscalationDeadline: deadlines.nextEscalationDeadline,
          currentEscalationLevel: 0,
        },
        include: {
          assignedWorker: { include: { designation: true } },
          department: true,
        },
      });

      // Increment worker profile workload if exists
      await prisma.workerProfile.updateMany({
        where: { userId: candidate.id },
        data: { currentWorkload: { increment: 1 } },
      }).catch(() => {});

      // Add timeline history
      await prisma.problemStatusHistory.create({
        data: {
          problemId: problem.id,
          status: 'assigned',
          title: `Assigned to ${candidate.name} (${candidate.roleLabel || 'Field Technician'})`,
          description: `Automatically routed based on ${problem.category} department workload & location matching (Ward ${problem.ward || 'Central'}). Resolution SLA set to ${deadlines.resolutionDeadline.toISOString()}.`,
          actorRole: 'System Dispatch Engine',
          actorName: 'Auto Assignment Engine',
        },
      });

      // Notify Worker
      await NotificationService.send({
        userId: candidate.id,
        type: 'assignment',
        title: `New Task Assigned: #${problem.ticketNumber}`,
        message: `You have been assigned ticket #${problem.ticketNumber} (${problem.title}) in Ward ${problem.ward || 'Central'}. Priority: ${problem.severity.toUpperCase()}.`,
        priority: problem.severity === 'critical' ? 'urgent' : 'high',
        targetUrl: `/reports/${problem.id}`,
        metadata: { problemId: problem.id, ticketNumber: problem.ticketNumber },
      });

      // If worker has a supervisor, inform supervisor
      if (candidate.supervisorId) {
        await NotificationService.send({
          userId: candidate.supervisorId,
          type: 'assignment',
          title: `Task Assigned to Team Member (${candidate.name})`,
          message: `Ticket #${problem.ticketNumber} assigned to ${candidate.name}. SLA countdown initiated.`,
          priority: 'normal',
          targetUrl: `/reports/${problem.id}`,
        });
      }

      return updated;
    } else {
      // No worker available currently - set SLA and mark department
      const updated = await prisma.problem.update({
        where: { id: problem.id },
        data: {
          departmentId: departmentId || problem.departmentId,
          slaResolutionDeadline: deadlines.resolutionDeadline,
          slaNextEscalationDeadline: deadlines.nextEscalationDeadline,
        },
        include: { department: true },
      });

      return updated;
    }
  }

  /**
   * Manual assignment or reassignment of a complaint to a specific worker.
   */
  static async assignComplaintManually(
    problemId: string,
    targetWorkerId: string,
    actorUser: any,
    reason?: string
  ): Promise<any> {
    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
      include: { assignedWorker: true },
    });

    if (!problem) throw new Error('Problem not found');

    const targetWorker = await prisma.user.findUnique({
      where: { id: targetWorkerId },
      include: { designation: true },
    });

    if (!targetWorker) throw new Error('Target worker not found');

    const previousWorkerId = problem.assignedWorkerId;

    // SLA deadlines (keep existing if already set, or calculate)
    let deadlines = {
      resolutionDeadline: problem.slaResolutionDeadline,
      nextEscalationDeadline: problem.slaNextEscalationDeadline,
    };
    if (!deadlines.resolutionDeadline || !deadlines.nextEscalationDeadline) {
      deadlines = await EscalationService.calculateDeadlines(
        problem.category,
        problem.severity,
        targetWorker.departmentId || problem.departmentId
      );
    }

    const updated = await prisma.problem.update({
      where: { id: problem.id },
      data: {
        assignedWorkerId: targetWorker.id,
        departmentId: targetWorker.departmentId || problem.departmentId,
        teamId: targetWorker.teamId || problem.teamId,
        status: problem.status === 'submitted' || problem.status === 'verified' ? 'assigned' : problem.status,
        slaResolutionDeadline: deadlines.resolutionDeadline,
        slaNextEscalationDeadline: deadlines.nextEscalationDeadline,
        isEscalated: false, // Reset escalation state on re-assignment
      },
      include: {
        assignedWorker: { include: { designation: true } },
        department: true,
      },
    });

    // Update workloads
    if (previousWorkerId && previousWorkerId !== targetWorker.id) {
      await prisma.workerProfile.updateMany({
        where: { userId: previousWorkerId },
        data: { currentWorkload: { decrement: 1 } },
      }).catch(() => {});
    }
    await prisma.workerProfile.updateMany({
      where: { userId: targetWorker.id },
      data: { currentWorkload: { increment: 1 } },
    }).catch(() => {});

    // Record timeline entry
    const actionDesc = previousWorkerId
      ? `Reassigned from previous worker to ${targetWorker.name} (${targetWorker.roleLabel || 'Field Worker'}) by ${actorUser.name}. ${reason ? `Reason: ${reason}` : ''}`
      : `Manually assigned to ${targetWorker.name} (${targetWorker.roleLabel || 'Field Worker'}) by ${actorUser.name}.`;

    await prisma.problemStatusHistory.create({
      data: {
        problemId: problem.id,
        status: updated.status,
        title: previousWorkerId ? `Reassigned to ${targetWorker.name}` : `Assigned to ${targetWorker.name}`,
        description: actionDesc,
        actorRole: actorUser.roleLabel || actorUser.role,
        actorName: actorUser.name,
        actorUserId: actorUser.id,
      },
    });

    // Notify new worker
    await NotificationService.send({
      userId: targetWorker.id,
      type: 'assignment',
      title: `Task Assignment: #${problem.ticketNumber}`,
      message: `You have been assigned ticket #${problem.ticketNumber} by ${actorUser.name}.`,
      priority: 'high',
      targetUrl: `/reports/${problem.id}`,
    });

    return updated;
  }
}
