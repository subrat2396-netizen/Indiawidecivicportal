import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { EscalationService } from './escalationService';
import { NotificationService } from './notificationService';
import { sendSuccess, sendError } from '../utils/response';

export interface WorkerMatchEvaluation {
  worker: any;
  matchScore: number; // 0 - 100
  criteria: string[];
  skillsMatched: boolean;
  workloadStatus: 'optimal' | 'moderate' | 'heavy';
  distanceProximity: 'exact_ward' | 'same_locality' | 'same_city' | 'department_wide';
}

export class AssignmentService {
  /**
   * Trade keyword mappings for complaint categories
   */
  private static readonly CATEGORY_TRADE_MAPPINGS: Record<string, string[]> = {
    streetlights: ['electrician', 'electrical', 'wireman', 'lighting', 'power'],
    roads: ['road_mason', 'civil', 'mason', 'asphalt', 'paving', 'road_worker'],
    drainage: ['drainage_worker', 'plumber', 'sewage', 'sanitation_technician'],
    water_supply: ['plumber', 'water_works', 'pipeline', 'valve_operator'],
    garbage: ['sanitation', 'solid_waste', 'driver', 'conservancy', 'waste_collector'],
    sanitation: ['sanitation', 'cleaner', 'public_health', 'conservancy'],
    public_infrastructure: ['civil', 'carpenter', 'welder', 'maintenance', 'fitter'],
  };

  /**
   * Multi-factor scoring function assessing worker suitability for a complaint
   */
  static evaluateWorkerSuitability(worker: any, problem: any): WorkerMatchEvaluation {
    let matchScore = 0;
    const criteria: string[] = [];

    // 1. Skill / Trade Matching (+35 points)
    const requiredTrades = this.CATEGORY_TRADE_MAPPINGS[problem.category] || [];
    const workerTrade = (worker.workerProfile?.trade || '').toLowerCase();
    const skillsMatched = requiredTrades.some((t) => workerTrade.includes(t));

    if (skillsMatched) {
      matchScore += 35;
      criteria.push(`Specialized skill match: Certified in ${workerTrade || 'required trade'}`);
    } else if (worker.departmentId === problem.departmentId) {
      matchScore += 20;
      criteria.push('Departmental service match');
    }

    // 2. Geographic Proximity & Service Area (+30 points)
    let distanceProximity: WorkerMatchEvaluation['distanceProximity'] = 'department_wide';
    if (problem.ward && worker.ward && problem.ward.toLowerCase() === worker.ward.toLowerCase()) {
      matchScore += 30;
      distanceProximity = 'exact_ward';
      criteria.push(`Local ward match: Ward ${worker.ward}`);
    } else if (problem.locality && worker.locality && problem.locality.toLowerCase() === worker.locality.toLowerCase()) {
      matchScore += 25;
      distanceProximity = 'same_locality';
      criteria.push(`Locality coverage: ${worker.locality}`);
    } else if (problem.cityId && worker.cityId && problem.cityId.toLowerCase() === worker.cityId.toLowerCase()) {
      matchScore += 15;
      distanceProximity = 'same_city';
      criteria.push('Municipal city zone coverage');
    }

    // 3. Workload Optimization (+25 points)
    const currentWorkload = worker.workerProfile?.currentWorkload || 0;
    let workloadStatus: WorkerMatchEvaluation['workloadStatus'] = 'optimal';

    if (currentWorkload === 0) {
      matchScore += 25;
      criteria.push('Optimal availability: 0 active tasks');
    } else if (currentWorkload <= 2) {
      matchScore += 18;
      workloadStatus = 'optimal';
      criteria.push(`Low active workload: ${currentWorkload} active tasks`);
    } else if (currentWorkload <= 4) {
      matchScore += 10;
      workloadStatus = 'moderate';
      criteria.push(`Moderate workload: ${currentWorkload} active tasks`);
    } else {
      matchScore += 2;
      workloadStatus = 'heavy';
      criteria.push(`Heavy workload: ${currentWorkload} active tasks`);
    }

    // 4. Rating & Track Record (+10 points)
    const rating = worker.workerProfile?.averageRating || 5.0;
    if (rating >= 4.5) {
      matchScore += 10;
      criteria.push(`High citizen satisfaction rating: ${rating.toFixed(1)}/5.0`);
    }

    // 5. Critical Emergency Severity Routing
    if (problem.severity === 'critical') {
      const designationLevel = worker.designation?.level || 1;
      if (designationLevel >= 2) {
        matchScore += 10;
        criteria.push('Senior/Lead field technician assigned for emergency life-safety priority');
      }
    }

    // Availability penalty
    if (worker.workerProfile && worker.workerProfile.isAvailable === false) {
      matchScore = Math.max(0, matchScore - 50);
      criteria.push('Worker currently marked off-duty/unavailable');
    }

    matchScore = Math.min(100, Math.max(0, matchScore));

    return {
      worker,
      matchScore,
      criteria,
      skillsMatched,
      workloadStatus,
      distanceProximity,
    };
  }

  /**
   * Retrieves ranked recommended workers for a complaint based on multi-factor scoring
   */
  static async getRecommendedWorkers(problemId: string): Promise<WorkerMatchEvaluation[]> {
    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
      include: { department: true },
    });

    if (!problem) throw new Error('Problem not found');

    // Query active verified workers
    const workers = await prisma.user.findMany({
      where: {
        role: 'worker',
        accountStatus: 'active',
        verificationStatus: 'verified',
        OR: [
          { departmentId: problem.departmentId },
          { cityId: problem.cityId },
        ],
      },
      include: {
        workerProfile: { include: { department: true } },
        designation: true,
        departmentRel: true,
      },
    });

    const evaluations = workers.map((w) => this.evaluateWorkerSuitability(w, problem));

    // Sort descending by match score
    evaluations.sort((a, b) => b.matchScore - a.matchScore);

    return evaluations;
  }

  /**
   * Automatically assigns a complaint to the best available field worker/team using smart multi-factor ranking.
   */
  static async autoAssignComplaint(problemId: string): Promise<any> {
    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
      include: { department: true, assignedWorker: true },
    });

    if (!problem) throw new Error('Problem not found');
    if (problem.assignedWorkerId) {
      return problem; // Atomic guard: already assigned, prevent double assignment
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

    // Calculate SLA deadlines
    const deadlines = await EscalationService.calculateDeadlines(
      problem.category,
      problem.severity,
      departmentId
    );

    // Get smart ranked recommendations
    const recommendations = await this.getRecommendedWorkers(problem.id).catch(() => []);
    const candidateEvaluation = recommendations.length > 0 ? recommendations[0] : null;
    const candidate = candidateEvaluation ? candidateEvaluation.worker : null;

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

      // Add timeline history with smart matching criteria
      const criteriaSummary = candidateEvaluation?.criteria.slice(0, 2).join('; ') || 'Departmental workload balance';
      await prisma.problemStatusHistory.create({
        data: {
          problemId: problem.id,
          status: 'assigned',
          title: `Smart Dispatched to ${candidate.name} (${candidate.roleLabel || 'Field Technician'})`,
          description: `Assigned via Smart Worker Matching Engine (Match Score: ${candidateEvaluation?.matchScore || 85}%). Factors: ${criteriaSummary}. Resolution SLA deadline: ${deadlines.resolutionDeadline.toISOString()}.`,
          actorRole: 'System Dispatch Engine',
          actorName: 'Smart Assignment Engine',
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
      // No eligible worker available currently - set SLA deadlines and maintain department queue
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

  /**
   * Express Route Handler: Get ranked recommended workers with match scores
   */
  static async getRecommendedWorkersHandler(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const recommendations = await AssignmentService.getRecommendedWorkers(id);

      const formatted = recommendations.map((r) => ({
        workerId: r.worker.id,
        name: r.worker.name,
        roleLabel: r.worker.roleLabel,
        trade: r.worker.workerProfile?.trade,
        department: r.worker.departmentRel?.name || 'Municipal Field Crew',
        currentWorkload: r.worker.workerProfile?.currentWorkload || 0,
        averageRating: r.worker.workerProfile?.averageRating || 5.0,
        isAvailable: r.worker.workerProfile?.isAvailable !== false,
        matchScore: r.matchScore,
        criteria: r.criteria,
        workloadStatus: r.workloadStatus,
        distanceProximity: r.distanceProximity,
      }));

      return sendSuccess(res, formatted);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to calculate worker recommendations', 500);
    }
  }

  /**
   * Express Route Handler: Manual assignment or reassignment by supervisor/officer
   */
  static async assignManualHandler(req: Request, res: Response) {
    try {
      if (!req.user) return sendError(res, 'Authentication required', 401);

      const { id } = req.params;
      const { workerId, reason } = req.body;

      if (!workerId) return sendError(res, 'workerId is required', 400);

      const updated = await AssignmentService.assignComplaintManually(
        id,
        workerId,
        req.user,
        reason
      );

      return sendSuccess(res, updated, 'Complaint assigned successfully');
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to assign complaint', 500);
    }
  }
}
