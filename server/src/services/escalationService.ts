import { prisma } from '../config/prisma';
import { NotificationService } from './notificationService';

export interface SlaDeadlines {
  resolutionDeadline: Date;
  nextEscalationDeadline: Date;
}

export class EscalationService {
  /**
   * Retrieves matching SLA rule for department, category, and severity.
   */
  static async getSlaRule(category: string, severity: string, departmentId?: string | null) {
    // 1. Try department-specific rule
    if (departmentId) {
      const deptRule = await prisma.slaRule.findFirst({
        where: {
          departmentId,
          category,
          severity,
          isActive: true,
        },
      });
      if (deptRule) return deptRule;
    }

    // 2. Try global category rule
    const catRule = await prisma.slaRule.findFirst({
      where: {
        departmentId: null,
        category,
        severity,
        isActive: true,
      },
    });
    if (catRule) return catRule;

    // 3. Try global default for severity
    const sevRule = await prisma.slaRule.findFirst({
      where: {
        departmentId: null,
        category: 'all',
        severity,
        isActive: true,
      },
    });
    if (sevRule) return sevRule;

    // Baseline fallback
    const defaults: Record<string, { res: number; esc: number }> = {
      critical: { res: 6, esc: 2 },
      high: { res: 24, esc: 8 },
      medium: { res: 48, esc: 16 },
      low: { res: 72, esc: 24 },
    };
    const chosen = defaults[severity] || defaults.medium;
    return {
      resolutionHours: chosen.res,
      escalationIntervalHours: chosen.esc,
      maxEscalationLevel: 5,
    };
  }

  /**
   * Calculates initial resolution deadline and first escalation deadline for a new complaint.
   */
  static async calculateDeadlines(
    category: string,
    severity: string,
    departmentId?: string | null
  ): Promise<SlaDeadlines> {
    const rule = await this.getSlaRule(category, severity, departmentId);
    const now = new Date();

    const resolutionDeadline = new Date(now.getTime() + rule.resolutionHours * 60 * 60 * 1000);
    const nextEscalationDeadline = new Date(now.getTime() + rule.escalationIntervalHours * 60 * 60 * 1000);

    return { resolutionDeadline, nextEscalationDeadline };
  }

  /**
   * Determines the next recipient in the administrative hierarchy for escalation.
   */
  static async findNextEscalationRecipient(problem: any): Promise<{
    user: any | null;
    designationTitle: string;
    level: number;
    isTopCeiling: boolean;
  }> {
    const currentEscLevel = problem.currentEscalationLevel || 0;

    // Case 1: Initial level (Level 0) -> Escalate to assigned worker's direct supervisor
    if (currentEscLevel === 0 && problem.assignedWorker) {
      if (problem.assignedWorker.supervisorId) {
        const supervisor = await prisma.user.findUnique({
          where: { id: problem.assignedWorker.supervisorId },
          include: { designation: true },
        });
        if (supervisor && supervisor.accountStatus === 'active') {
          return {
            user: supervisor,
            designationTitle: supervisor.designation?.title || 'Field Supervisor',
            level: 1,
            isTopCeiling: false,
          };
        }
      }
    }

    // Case 2: Escalate up the hierarchy by designation level
    // Hierarchy Levels:
    // Level 1: Field Worker
    // Level 2: Sr Technician
    // Level 3: Supervisor
    // Level 4: Junior Engineer (JE)
    // Level 5: Assistant Executive Engineer (AEE)
    // Level 6: Executive Engineer / Dept Head
    // Level 7: Additional Commissioner
    // Level 8: Municipal Commissioner
    const targetLevels = [3, 4, 5, 6, 7, 8];
    const nextTargetLevelIndex = Math.min(currentEscLevel, targetLevels.length - 1);
    const targetLevel = targetLevels[nextTargetLevelIndex];

    // Find candidate user matching department and target designation level
    const candidates = await prisma.user.findMany({
      where: {
        accountStatus: 'active',
        verificationStatus: 'verified',
        designation: {
          level: { gte: targetLevel },
        },
        OR: [
          { departmentId: problem.departmentId },
          { role: 'super_admin' },
          { role: 'officer' },
        ],
      },
      include: { designation: true },
      orderBy: [
        { designation: { level: 'asc' } },
        { createdAt: 'asc' },
      ],
      take: 1,
    });

    if (candidates.length > 0) {
      const recipient = candidates[0];
      const isTop = (recipient.designation?.level || 0) >= 8 || currentEscLevel >= 5;
      return {
        user: recipient,
        designationTitle: recipient.designation?.title || recipient.roleLabel,
        level: currentEscLevel + 1,
        isTopCeiling: isTop,
      };
    }

    // Fallback: Super admin or department head
    const admin = await prisma.user.findFirst({
      where: {
        role: { in: ['super_admin', 'dept_admin', 'officer'] },
        accountStatus: 'active',
      },
      include: { designation: true },
    });

    return {
      user: admin,
      designationTitle: admin?.designation?.title || 'Administrative Authority',
      level: currentEscLevel + 1,
      isTopCeiling: true,
    };
  }

  /**
   * Processes automatic escalation for a specific complaint whose deadline has passed.
   */
  static async escalateComplaint(problemId: string, reasonOverride?: string): Promise<any> {
    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
      include: {
        assignedWorker: { include: { designation: true } },
        escalatedToUser: { include: { designation: true } },
        department: true,
        city: true,
      },
    });

    if (!problem) return null;

    // Do not escalate if resolved, closed, rejected, or SLA paused
    if (['resolved', 'closed', 'rejected'].includes(problem.status) || problem.isSlaPaused) {
      return null;
    }

    const { user: nextOfficer, designationTitle, level, isTopCeiling } =
      await this.findNextEscalationRecipient(problem);

    const rule = await this.getSlaRule(problem.category, problem.severity, problem.departmentId);
    const now = new Date();
    const nextIntervalMs = rule.escalationIntervalHours * 60 * 60 * 1000;
    const nextDeadline = new Date(now.getTime() + nextIntervalMs);

    const currentHandlerName =
      problem.escalatedToUser?.name || problem.assignedWorker?.name || 'Unassigned Queue';
    const reason =
      reasonOverride ||
      `SLA escalation interval breached (${rule.escalationIntervalHours}h) at level ${problem.currentEscalationLevel}. Work remains pending.`;

    // 1. Record ComplaintEscalation
    await prisma.complaintEscalation.create({
      data: {
        problemId: problem.id,
        fromUserId: problem.escalatedToUserId || problem.assignedWorkerId,
        toUserId: nextOfficer?.id || null,
        fromDesignation:
          problem.escalatedToUser?.roleLabel || problem.assignedWorker?.roleLabel || 'Assigned Worker',
        toDesignation: designationTitle,
        escalationLevel: level,
        reason,
        escalatedAt: now,
      },
    });

    // 2. Update Problem Record
    const updated = await prisma.problem.update({
      where: { id: problem.id },
      data: {
        isEscalated: true,
        currentEscalationLevel: level,
        escalatedToUserId: nextOfficer?.id || problem.escalatedToUserId,
        slaNextEscalationDeadline: isTopCeiling ? null : nextDeadline, // Stop scheduling further if ceiling reached
      },
    });

    // 3. Add to Audit Timeline
    const timelineTitle = isTopCeiling
      ? `Highest Escalation Level Reached — Escalated to ${designationTitle}`
      : `Complaint Auto-Escalated to Level ${level} (${designationTitle})`;

    await prisma.problemStatusHistory.create({
      data: {
        problemId: problem.id,
        status: problem.status,
        title: timelineTitle,
        description: `Overdue SLA timer expired without resolution from ${currentHandlerName}. Escalated to ${nextOfficer?.name || 'Municipal Authority'} (${designationTitle}). ${reason}`,
        actorRole: 'SLA Escalation Engine',
        actorName: 'System Automation',
      },
    });

    // 4. Send Notifications
    if (nextOfficer) {
      await NotificationService.send({
        userId: nextOfficer.id,
        type: 'escalation',
        title: `⚠️ Urgent: Ticket #${problem.ticketNumber} Escalated to You`,
        message: `Complaint regarding ${problem.category} in Ward ${problem.ward} has exceeded SLA resolution timeframe and requires supervisor intervention.`,
        priority: problem.severity === 'critical' ? 'urgent' : 'high',
        targetUrl: `/reports/${problem.id}`,
        metadata: { problemId: problem.id, ticketNumber: problem.ticketNumber, level },
      });
    }

    if (problem.assignedWorkerId && problem.assignedWorkerId !== nextOfficer?.id) {
      await NotificationService.send({
        userId: problem.assignedWorkerId,
        type: 'sla_warning',
        title: `Ticket #${problem.ticketNumber} Escalated Upward`,
        message: `Your assigned task in Ward ${problem.ward} exceeded SLA and has escalated to ${designationTitle} ${nextOfficer?.name || ''}.`,
        priority: 'high',
        targetUrl: `/reports/${problem.id}`,
      });
    }

    return updated;
  }

  /**
   * Background runner: Scans all pending complaints with expired SLA escalation timers and executes escalations.
   */
  static async checkAndProcessEscalations(): Promise<{ processedCount: number }> {
    const now = new Date();

    const overdueComplaints = await prisma.problem.findMany({
      where: {
        status: { in: ['submitted', 'verified', 'assigned', 'in_progress', 'under_review', 'reopened'] },
        isSlaPaused: false,
        slaNextEscalationDeadline: { lte: now },
      },
      select: { id: true, ticketNumber: true },
    });

    let processedCount = 0;
    for (const item of overdueComplaints) {
      try {
        await this.escalateComplaint(item.id);
        processedCount++;
      } catch (err) {
        console.warn(`Failed to process escalation for ${item.ticketNumber}:`, err);
      }
    }

    return { processedCount };
  }

  /**
   * Immediate emergency escalation for critical life-safety hazards.
   */
  static async escalateEmergency(problemId: string, reason: string, actorUser: any): Promise<any> {
    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
      include: { department: true },
    });

    if (!problem) throw new Error('Problem not found');

    // Find senior engineering officer / department head
    const seniorOfficer = await prisma.user.findFirst({
      where: {
        accountStatus: 'active',
        verificationStatus: 'verified',
        designation: { level: { gte: 5 } },
        OR: [
          { departmentId: problem.departmentId },
          { role: { in: ['officer', 'super_admin'] } },
        ],
      },
      include: { designation: true },
      orderBy: { designation: { level: 'desc' } },
    });

    const now = new Date();
    await prisma.complaintEscalation.create({
      data: {
        problemId: problem.id,
        fromUserId: actorUser.id,
        toUserId: seniorOfficer?.id,
        fromDesignation: actorUser.roleLabel,
        toDesignation: seniorOfficer?.designation?.title || 'Executive Engineer',
        escalationLevel: 99, // Emergency Code
        reason: `EMERGENCY ESCALATION: ${reason}`,
        escalatedAt: now,
      },
    });

    const updated = await prisma.problem.update({
      where: { id: problem.id },
      data: {
        severity: 'critical',
        isEscalated: true,
        escalatedToUserId: seniorOfficer?.id,
      },
    });

    await prisma.problemStatusHistory.create({
      data: {
        problemId: problem.id,
        status: problem.status,
        title: '🚨 Emergency Priority Escalation Triggered',
        description: `Triggered by ${actorUser.name} (${actorUser.roleLabel}). Severity upgraded to CRITICAL. Reason: "${reason}". Direct dispatch to ${seniorOfficer?.name || 'Executive Directorate'}.`,
        actorRole: actorUser.roleLabel,
        actorName: actorUser.name,
        actorUserId: actorUser.id,
      },
    });

    if (seniorOfficer) {
      await NotificationService.send({
        userId: seniorOfficer.id,
        type: 'escalation',
        title: `🚨 EMERGENCY HAZARD: Ticket #${problem.ticketNumber}`,
        message: `Critical safety escalation logged: "${reason}". Immediate executive action mandated.`,
        priority: 'urgent',
        targetUrl: `/reports/${problem.id}`,
      });
    }

    return updated;
  }

  /**
   * Pauses the SLA countdown for approved administrative reasons (e.g., site inaccessible, specialized parts pending).
   */
  static async pauseSla(problemId: string, reason: string, actorUser: any): Promise<any> {
    const problem = await prisma.problem.findUnique({ where: { id: problemId } });
    if (!problem) throw new Error('Problem not found');

    const updated = await prisma.problem.update({
      where: { id: problemId },
      data: {
        isSlaPaused: true,
        slaPauseReason: reason,
        slaPausedAt: new Date(),
      },
    });

    await prisma.problemStatusHistory.create({
      data: {
        problemId: problem.id,
        status: problem.status,
        title: 'SLA Timer Paused — Verified Site Ground Condition',
        description: `SLA timer temporarily frozen by ${actorUser.name}. Approved Reason: "${reason}".`,
        actorRole: actorUser.roleLabel,
        actorName: actorUser.name,
        actorUserId: actorUser.id,
      },
    });

    return updated;
  }

  /**
   * Resumes the paused SLA countdown, extending the deadlines by the paused duration.
   */
  static async resumeSla(problemId: string, actorUser: any): Promise<any> {
    const problem = await prisma.problem.findUnique({ where: { id: problemId } });
    if (!problem || !problem.isSlaPaused || !problem.slaPausedAt) {
      throw new Error('Problem is not currently paused');
    }

    const now = new Date();
    const pausedMs = now.getTime() - problem.slaPausedAt.getTime();
    const pausedMinutes = Math.round(pausedMs / (60 * 1000));

    // Shift deadlines forward by the paused duration
    const newResolutionDeadline = problem.slaResolutionDeadline
      ? new Date(problem.slaResolutionDeadline.getTime() + pausedMs)
      : null;
    const newEscalationDeadline = problem.slaNextEscalationDeadline
      ? new Date(problem.slaNextEscalationDeadline.getTime() + pausedMs)
      : null;

    const updated = await prisma.problem.update({
      where: { id: problemId },
      data: {
        isSlaPaused: false,
        slaPauseReason: null,
        slaPausedAt: null,
        totalPausedMinutes: problem.totalPausedMinutes + pausedMinutes,
        slaResolutionDeadline: newResolutionDeadline,
        slaNextEscalationDeadline: newEscalationDeadline,
      },
    });

    await prisma.problemStatusHistory.create({
      data: {
        problemId: problem.id,
        status: problem.status,
        title: 'SLA Timer Resumed',
        description: `Work order resumed by ${actorUser.name}. Paused duration (${pausedMinutes} mins) credited to deadline.`,
        actorRole: actorUser.roleLabel,
        actorName: actorUser.name,
        actorUserId: actorUser.id,
      },
    });

    return updated;
  }
}
