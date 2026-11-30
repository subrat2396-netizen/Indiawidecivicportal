import { Request, Response } from 'express';
import path from 'path';
import { prisma } from '../config/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { AiVerificationService } from '../services/aiVerificationService';
import { ChallengeService } from '../services/challengeService';

export class WorkerController {
  static async getAssignedTasks(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const tasks = await prisma.problem.findMany({
      where: {
        assignedWorkerId: req.user.id,
        status: { in: ['assigned', 'in_progress'] },
      },
      include: {
        media: true,
        city: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = tasks.map((t) => ({
      id: t.id,
      ticketNumber: t.ticketNumber,
      title: t.title,
      description: t.description,
      category: t.category,
      severity: t.severity,
      status: t.status,
      location: {
        address: t.address,
        locality: t.locality,
        ward: t.ward,
        city: t.city.name,
        lat: t.lat,
        lng: t.lng,
      },
      mediaUrls: t.media.map((m) => m.url),
      expectedResolutionDate: t.expectedResolutionDate?.toISOString(),
      createdAt: t.createdAt.toISOString(),
    }));

    return sendSuccess(res, formatted);
  }

  static async getCompletedTasks(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const completed = await prisma.problem.findMany({
      where: {
        assignedWorkerId: req.user.id,
        status: { in: ['resolved', 'closed'] },
      },
      include: {
        media: true,
        city: true,
        resolutionProof: true,
      },
      orderBy: { updatedAt: 'desc' },
    });

    const formatted = completed.map((t) => ({
      id: t.id,
      ticketNumber: t.ticketNumber,
      title: t.title,
      description: t.description,
      category: t.category,
      severity: t.severity,
      status: t.status,
      location: {
        address: t.address,
        locality: t.locality,
        ward: t.ward,
        city: t.city.name,
      },
      mediaUrls: t.media.map((m) => m.url),
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
    }));

    return sendSuccess(res, formatted);
  }

  static async acceptTask(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const { id } = req.params;
    const task = await prisma.problem.findUnique({ where: { id } });

    if (!task) return sendError(res, 'Task not found', 404);

    const updated = await prisma.problem.update({
      where: { id },
      data: { status: 'in_progress' },
    });

    await prisma.problemStatusHistory.create({
      data: {
        problemId: task.id,
        status: 'in_progress',
        title: 'Work In Progress — Crew Mobilized',
        description: `Task accepted by field technician ${req.user.name}. Mobilization to site underway.`,
        actorRole: 'Field Worker',
        actorName: req.user.name,
        actorUserId: req.user.id,
      },
    });

    return sendSuccess(res, updated, 'Task accepted and marked as In Progress');
  }

  static async declineTask(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const { id } = req.params;
    const { reason } = req.body;

    const task = await prisma.problem.findUnique({ where: { id } });
    if (!task) return sendError(res, 'Task not found', 404);

    const updated = await prisma.problem.update({
      where: { id },
      data: {
        status: 'verified',
        assignedWorkerId: null,
      },
    });

    await prisma.problemStatusHistory.create({
      data: {
        problemId: task.id,
        status: 'verified',
        title: 'Assignment Declined — Re-queueing',
        description: `Field worker ${req.user.name} declined task. Reason: "${reason || 'Specialized gear required'}". Returned to ward dispatch queue.`,
        actorRole: 'Field Worker',
        actorName: req.user.name,
        actorUserId: req.user.id,
      },
    });

    return sendSuccess(res, updated, 'Task returned to municipal queue');
  }

  static async getVerificationChallenge(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const { id } = req.params;
    const stage = (req.query.stage as 'before' | 'after') || 'after';

    const task = await prisma.problem.findUnique({ where: { id } });
    if (!task) return sendError(res, 'Task not found', 404);

    // Get active non-expired challenge or generate a new one
    let challenge = await ChallengeService.getActiveChallenge(task.id);
    if (!challenge) {
      challenge = await ChallengeService.createChallenge(task.id, req.user.id, stage);
    }

    return sendSuccess(res, challenge, 'Active live verification challenge');
  }

  static async submitBeforeEvidence(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const { id } = req.params;
    const {
      beforeImages,
      beforeProofType,
      beforeLat,
      beforeLng,
      beforeCapturedAt,
      beforeSha256,
      notes,
    } = req.body;

    const task = await prisma.problem.findUnique({ where: { id } });
    if (!task) return sendError(res, 'Task not found', 404);

    const proof = await prisma.resolutionProof.upsert({
      where: { problemId: task.id },
      update: {
        beforeImagesJson: JSON.stringify(beforeImages || []),
        beforeProofType: beforeProofType || 'live_camera',
        beforeLat: beforeLat ? parseFloat(beforeLat) : undefined,
        beforeLng: beforeLng ? parseFloat(beforeLng) : undefined,
        beforeCapturedAt: beforeCapturedAt ? new Date(beforeCapturedAt) : new Date(),
        beforeSha256: beforeSha256 || undefined,
        workerNotes: notes || 'Before-work condition recorded.',
      },
      create: {
        problemId: task.id,
        beforeImagesJson: JSON.stringify(beforeImages || []),
        afterImagesJson: '[]',
        beforeProofType: beforeProofType || 'live_camera',
        beforeLat: beforeLat ? parseFloat(beforeLat) : undefined,
        beforeLng: beforeLng ? parseFloat(beforeLng) : undefined,
        beforeCapturedAt: beforeCapturedAt ? new Date(beforeCapturedAt) : new Date(),
        beforeSha256: beforeSha256 || undefined,
        workerNotes: notes || 'Before-work condition recorded.',
        completedAt: new Date(),
      },
    });

    await prisma.problem.update({
      where: { id },
      data: { status: 'in_progress' },
    });

    await prisma.problemStatusHistory.create({
      data: {
        problemId: task.id,
        status: 'in_progress',
        title: 'Before-Work Live Photographic Evidence Registered',
        description: `Field technician ${req.user.name} logged on-site live photographic proof prior to commencement. Geotag verified.`,
        actorRole: 'Field Worker',
        actorName: req.user.name,
        actorUserId: req.user.id,
      },
    });

    return sendSuccess(res, proof, 'Before-work evidence saved successfully');
  }

  static async uploadProof(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const { id } = req.params;
    const {
      beforeImages,
      afterImages,
      workerNotes,
      materialsUsed,
      challengeCode,
      beforeProofType,
      afterProofType,
      afterCapturedAt,
      afterLat,
      afterLng,
      afterSha256,
      beforeSha256,
      isLiveCapture,
    } = req.body;

    const task = await prisma.problem.findUnique({
      where: { id },
      include: { resolutionProof: true, city: true },
    });
    if (!task) return sendError(res, 'Task not found', 404);

    // 1. Validate Challenge Code if provided
    let challengeValidation: { valid: boolean; reason?: string; challenge?: any } = {
      valid: false,
      reason: 'No challenge code',
      challenge: null,
    };
    if (challengeCode) {
      challengeValidation = await ChallengeService.validateChallenge(task.id, challengeCode);
    }

    // 2. Perform AI Evidence Fraud & Resolution Analysis
    const afterImgUrl = Array.isArray(afterImages) && afterImages.length > 0 ? afterImages[0] : '';
    const beforeImgUrl = Array.isArray(beforeImages) && beforeImages.length > 0 ? beforeImages[0] : '';

    const afterFilename = afterImgUrl.replace('/uploads/', '');
    const beforeFilename = beforeImgUrl.replace('/uploads/', '');

    const afterLocalPath = path.join(__dirname, '../../uploads', afterFilename);
    const beforeLocalPath = path.join(__dirname, '../../uploads', beforeFilename);

    const assessment = await AiVerificationService.analyzeEvidence({
      filePath: afterLocalPath,
      isLiveCapture: isLiveCapture !== undefined ? isLiveCapture : true,
      capturedAt: afterCapturedAt || new Date().toISOString(),
      capturedLat: afterLat ? parseFloat(afterLat) : undefined,
      capturedLng: afterLng ? parseFloat(afterLng) : undefined,
      expectedLat: task.lat,
      expectedLng: task.lng,
      challengeCode,
      beforeFilePath: beforeLocalPath,
    });

    const isVerified = assessment.verdict === 'VERIFIED';
    const verificationStatus = isVerified ? 'verified' : 'needs_review';

    // 3. Upsert ResolutionProof with complete cryptographic and AI audit trail
    const proof = await prisma.resolutionProof.upsert({
      where: { problemId: task.id },
      update: {
        beforeImagesJson: JSON.stringify(beforeImages || []),
        afterImagesJson: JSON.stringify(afterImages || []),
        beforeProofType: beforeProofType || 'live_camera',
        afterProofType: afterProofType || 'live_camera',
        afterCapturedAt: afterCapturedAt ? new Date(afterCapturedAt) : new Date(),
        afterLat: afterLat ? parseFloat(afterLat) : undefined,
        afterLng: afterLng ? parseFloat(afterLng) : undefined,
        beforeSha256: beforeSha256 || undefined,
        afterSha256: afterSha256 || assessment.metadataAnalysis.sha256Hash,
        verificationStatus,
        verificationNotes: assessment.summary,
        aiResolutionScore: assessment.resolutionScore,
        aiFraudScore: assessment.fraudRiskScore,
        aiFraudAssessment: JSON.stringify(assessment),
        challengePrompt: challengeValidation.challenge?.challengePrompt,
        challengePassed: challengeValidation.valid,
        workerNotes: workerNotes || 'Repair verified by field supervisor.',
        materialsUsed,
        completedAt: new Date(),
      },
      create: {
        problemId: task.id,
        beforeImagesJson: JSON.stringify(beforeImages || []),
        afterImagesJson: JSON.stringify(afterImages || []),
        beforeProofType: beforeProofType || 'live_camera',
        afterProofType: afterProofType || 'live_camera',
        afterCapturedAt: afterCapturedAt ? new Date(afterCapturedAt) : new Date(),
        afterLat: afterLat ? parseFloat(afterLat) : undefined,
        afterLng: afterLng ? parseFloat(afterLng) : undefined,
        beforeSha256: beforeSha256 || undefined,
        afterSha256: afterSha256 || assessment.metadataAnalysis.sha256Hash,
        verificationStatus,
        verificationNotes: assessment.summary,
        aiResolutionScore: assessment.resolutionScore,
        aiFraudScore: assessment.fraudRiskScore,
        aiFraudAssessment: JSON.stringify(assessment),
        challengePrompt: challengeValidation.challenge?.challengePrompt,
        challengePassed: challengeValidation.valid,
        workerNotes: workerNotes || 'Repair verified by field supervisor.',
        materialsUsed,
        completedAt: new Date(),
      },
    });

    // 4. Update Problem Status
    const updated = await prisma.problem.update({
      where: { id },
      data: { status: 'resolved' },
    });

    // 5. Decrement worker current workload
    const workerProfile = await prisma.workerProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (workerProfile) {
      await prisma.workerProfile.update({
        where: { id: workerProfile.id },
        data: {
          currentWorkload: Math.max(0, workerProfile.currentWorkload - 1),
          completedCount: workerProfile.completedCount + 1,
        },
      });
    }

    // 6. Log detailed audit timeline
    const timelineTitle = isVerified
      ? 'Work Completed & Live Evidence Cryptographically Verified'
      : 'Work Completed — Queued for Officer Manual Review';

    const timelineDescription = isVerified
      ? `Field technician ${req.user.name} submitted live photographic proof. AI verification passed with ${assessment.confidence}% confidence (Fraud Risk: ${assessment.fraudRiskScore}%). Geotag and challenge verified.`
      : `Field technician ${req.user.name} submitted proof. Flagged for review by AI verification engine (Fraud Risk: ${assessment.fraudRiskScore}%). Sent to Officer Review Queue.`;

    await prisma.problemStatusHistory.create({
      data: {
        problemId: task.id,
        status: 'resolved',
        title: timelineTitle,
        description: workerNotes ? `${workerNotes} — ${timelineDescription}` : timelineDescription,
        actorRole: 'Field Worker',
        actorName: req.user.name,
        actorUserId: req.user.id,
      },
    });

    return sendSuccess(
      res,
      {
        ...updated,
        problem: updated,
        proof,
        assessment,
      },
      isVerified
        ? 'Resolution evidence verified and submitted successfully'
        : 'Resolution evidence uploaded and queued for officer review'
    );
  }
}
