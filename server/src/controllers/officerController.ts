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

  static async getManualReviewQueue(req: Request, res: Response) {
    const reviews = await prisma.resolutionProof.findMany({
      where: {
        verificationStatus: { in: ['needs_review', 'pending'] },
      },
      include: {
        problem: {
          include: {
            city: true,
            department: true,
            assignedWorker: true,
            media: true,
          },
        },
      },
      orderBy: { completedAt: 'desc' },
    });

    const formatted = reviews.map((r) => ({
      id: r.id,
      problemId: r.problemId,
      ticketNumber: r.problem.ticketNumber,
      title: r.problem.title,
      category: r.problem.category,
      severity: r.problem.severity,
      status: r.problem.status,
      city: r.problem.city.name,
      locality: r.problem.locality,
      ward: r.problem.ward,
      assignedWorker: r.problem.assignedWorker
        ? {
            id: r.problem.assignedWorker.id,
            name: r.problem.assignedWorker.name,
            roleLabel: r.problem.assignedWorker.roleLabel,
          }
        : undefined,
      beforeImages: JSON.parse(r.beforeImagesJson || '[]'),
      afterImages: JSON.parse(r.afterImagesJson || '[]'),
      beforeProofType: r.beforeProofType,
      afterProofType: r.afterProofType,
      beforeCapturedAt: r.beforeCapturedAt?.toISOString(),
      afterCapturedAt: r.afterCapturedAt?.toISOString(),
      beforeLat: r.beforeLat,
      beforeLng: r.beforeLng,
      afterLat: r.afterLat,
      afterLng: r.afterLng,
      beforeSha256: r.beforeSha256,
      afterSha256: r.afterSha256,
      verificationStatus: r.verificationStatus,
      verificationNotes: r.verificationNotes,
      aiResolutionScore: r.aiResolutionScore,
      aiFraudScore: r.aiFraudScore,
      aiFraudAssessment: r.aiFraudAssessment ? JSON.parse(r.aiFraudAssessment) : null,
      challengePrompt: r.challengePrompt,
      challengePassed: r.challengePassed,
      workerNotes: r.workerNotes,
      materialsUsed: r.materialsUsed,
      completedAt: r.completedAt.toISOString(),
    }));

    return sendSuccess(res, formatted);
  }

  static async reviewResolutionProof(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const { id } = req.params; // problemId or proofId
    const { decision, remarks } = req.body; // 'approve' | 'reject' | 'request_recapture'

    if (!decision || !['approve', 'reject', 'request_recapture'].includes(decision)) {
      return sendError(res, 'Valid decision (approve, reject, request_recapture) is required.', 400);
    }

    const proof = await prisma.resolutionProof.findFirst({
      where: {
        OR: [{ id }, { problemId: id }],
      },
      include: { problem: true },
    });

    if (!proof) return sendError(res, 'Resolution proof not found', 404);

    if (decision === 'approve') {
      const updatedProof = await prisma.resolutionProof.update({
        where: { id: proof.id },
        data: {
          verificationStatus: 'verified',
          verifiedByUserId: req.user.id,
          reviewedAt: new Date(),
          verificationNotes: remarks || `Manually verified & approved by Officer ${req.user.name}.`,
        },
      });

      await prisma.problem.update({
        where: { id: proof.problemId },
        data: { status: 'resolved' },
      });

      await prisma.problemStatusHistory.create({
        data: {
          problemId: proof.problemId,
          status: 'resolved',
          title: 'Evidence Manually Approved by Civic Officer',
          description: `Resolution evidence reviewed and approved by Officer ${req.user.name}. Notes: "${remarks || 'All standards satisfied.'}"`,
          actorRole: 'Civic Officer',
          actorName: req.user.name,
          actorUserId: req.user.id,
        },
      });

      await prisma.auditLog.create({
        data: {
          action: 'EVIDENCE_MANUALLY_APPROVED',
          targetId: proof.problemId,
          targetType: 'report',
          actorName: req.user.name,
          actorRole: req.user.roleLabel,
          actorUserId: req.user.id,
          details: `Officer approved resolution evidence for Ticket #${proof.problem.ticketNumber}`,
        },
      });

      return sendSuccess(res, updatedProof, 'Evidence approved and ticket marked resolved.');
    } else {
      // Reject or request recapture
      const updatedProof = await prisma.resolutionProof.update({
        where: { id: proof.id },
        data: {
          verificationStatus: 'rejected',
          reviewedAt: new Date(),
          verificationNotes: remarks || `Rejected by Officer ${req.user.name}. Recapture required.`,
        },
      });

      // Put problem back in progress for worker to re-attempt or re-capture
      await prisma.problem.update({
        where: { id: proof.problemId },
        data: { status: 'in_progress' },
      });

      await prisma.problemStatusHistory.create({
        data: {
          problemId: proof.problemId,
          status: 'in_progress',
          title: 'Evidence Rejected — Recapture Requested',
          description: `Officer ${req.user.name} rejected completion proof. Reason: "${remarks || 'Unclear evidence or incomplete repair.'}". Assigned back to field worker.`,
          actorRole: 'Civic Officer',
          actorName: req.user.name,
          actorUserId: req.user.id,
        },
      });

      await prisma.auditLog.create({
        data: {
          action: 'EVIDENCE_MANUALLY_REJECTED',
          targetId: proof.problemId,
          targetType: 'report',
          actorName: req.user.name,
          actorRole: req.user.roleLabel,
          actorUserId: req.user.id,
          details: `Officer rejected resolution evidence for Ticket #${proof.problem.ticketNumber}: "${remarks}"`,
        },
      });

      return sendSuccess(res, updatedProof, 'Evidence rejected and returned to worker for fresh capture.');
    }
  }
}
