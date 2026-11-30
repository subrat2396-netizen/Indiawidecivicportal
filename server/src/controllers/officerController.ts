import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { sendSuccess, sendError } from '../utils/response';

export class OfficerController {
  static async getTriageQueue(req: Request, res: Response) {
    const queue = await prisma.problem.findMany({
      where: {
        status: { in: ['submitted', 'under_review', 'reopened'] },
      },
      include: {
        city: true,
        media: true,
        department: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = queue.map((p) => ({
      id: p.id,
      ticketNumber: p.ticketNumber,
      title: p.title,
      description: p.description,
      category: p.category,
      severity: p.severity,
      status: p.status,
      location: {
        locality: p.locality,
        ward: p.ward,
        city: p.city.name,
        address: p.address,
      },
      mediaUrls: p.media.map((m) => m.url),
      createdAt: p.createdAt.toISOString(),
      department: p.department?.name,
    }));

    return sendSuccess(res, formatted);
  }

  static async verifyAndDispatch(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const { id } = req.params;
    const { targetDepartmentId, targetSeverity, assignedWorkerId } = req.body;

    const problem = await prisma.problem.findUnique({ where: { id } });
    if (!problem) return sendError(res, 'Report not found', 404);

    const worker = await prisma.user.findUnique({
      where: { id: assignedWorkerId },
      include: { workerProfile: true },
    });

    if (!worker || worker.verificationStatus !== 'verified') {
      return sendError(res, 'Selected worker is not verified or accredited for dispatch.', 400);
    }

    const updated = await prisma.problem.update({
      where: { id },
      data: {
        status: 'assigned',
        severity: targetSeverity || problem.severity,
        departmentId: targetDepartmentId || problem.departmentId,
        assignedWorkerId: worker.id,
      },
    });

    // Increment worker workload
    if (worker.workerProfile) {
      await prisma.workerProfile.update({
        where: { id: worker.workerProfile.id },
        data: { currentWorkload: worker.workerProfile.currentWorkload + 1 },
      });
    }

    await prisma.problemStatusHistory.create({
      data: {
        problemId: problem.id,
        status: 'assigned',
        title: 'Report Verified & Field Crew Dispatched',
        description: `Verified by ${req.user.name}. Priority set to ${targetSeverity || problem.severity}. Dispatched to field technician ${worker.name}.`,
        actorRole: 'Civic Officer',
        actorName: req.user.name,
        actorUserId: req.user.id,
      },
    });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        action: 'REPORT_DISPATCHED',
        targetId: problem.id,
        targetType: 'report',
        actorName: req.user.name,
        actorRole: req.user.roleLabel,
        actorUserId: req.user.id,
        details: `Ticket #${problem.ticketNumber} verified and assigned to worker ${worker.name}`,
      },
    });

    return sendSuccess(res, updated, 'Problem verified and dispatched to field crew');
  }

  static async rejectProblem(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const { id } = req.params;
    const { reason } = req.body;

    const problem = await prisma.problem.findUnique({ where: { id } });
    if (!problem) return sendError(res, 'Report not found', 404);

    const updated = await prisma.problem.update({
      where: { id },
      data: {
        status: 'rejected',
        adminNotes: reason,
      },
    });

    await prisma.problemStatusHistory.create({
      data: {
        problemId: problem.id,
        status: 'rejected',
        title: 'Grievance Rejected by Officer',
        description: `Rejected by ${req.user.name}. Reason: "${reason || 'Out of jurisdiction'}".`,
        actorRole: 'Civic Officer',
        actorName: req.user.name,
        actorUserId: req.user.id,
      },
    });

    return sendSuccess(res, updated, 'Problem rejected with recorded reason');
  }

  static async getAvailableWorkers(_req: Request, res: Response) {
    const workers = await prisma.user.findMany({
      where: {
        role: { startsWith: 'worker_' },
        verificationStatus: 'verified',
      },
      include: {
        workerProfile: {
          include: { department: true },
        },
      },
    });

    const formatted = workers.map((w) => ({
      id: w.id,
      name: w.name,
      role: w.role,
      roleLabel: w.roleLabel,
      trade: w.workerProfile?.trade,
      department: w.workerProfile?.department?.name || 'General Field Services',
      currentWorkload: w.workerProfile?.currentWorkload || 0,
      averageRating: w.workerProfile?.averageRating || 5.0,
    }));

    return sendSuccess(res, formatted);
  }
}
