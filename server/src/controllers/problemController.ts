import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { isCoordinateWithinBoundary, calculateDistanceMeters } from '../utils/geo';
import { AssignmentService } from '../services/assignmentService';
import { EscalationService } from '../services/escalationService';
import { AiVerificationService } from '../services/aiVerificationService';
import { AiSeverityService } from '../services/aiSeverityService';

export const createProblemSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string(),
  severity: z.string().default('medium'),
  lat: z.number(),
  lng: z.number(),
  address: z.string(),
  landmark: z.string().optional(),
  locality: z.string(),
  ward: z.string(),
  cityId: z.string(),
  approxPeopleAffected: z.number().optional().default(10),
  mediaUrls: z.array(z.string()).optional().default([]),
});

export class ProblemController {
  static async createProblem(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required to report problems', 401);

    const data = req.body;

    // 1. Boundary Guard Check (Requirement 6)
    const city = await prisma.city.findUnique({
      where: { id: data.cityId.toLowerCase() },
    });

    if (!city) {
      return sendError(res, `Selected city '${data.cityId}' is not registered.`, 404);
    }

    const isWithin = isCoordinateWithinBoundary(data.lat, data.lng, {
      minLat: city.minLat,
      maxLat: city.maxLat,
      minLng: city.minLng,
      maxLng: city.maxLng,
    });

    if (!isWithin) {
      return sendError(
        res,
        `Submission blocked: The selected coordinates fall outside ${city.name} municipal boundaries. Citizens can submit reports only within their active city.`,
        400
      );
    }

    // 2. Department Auto-Routing (Requirement 12)
    const department = await prisma.department.findFirst({
      where: {
        cityId: city.id,
        category: data.category,
      },
    });

    // 3. Unique Ticket Sequence Generation
    const cityPrefix = city.name.slice(0, 3).toUpperCase();
    const randomTicketSeq = Math.floor(1000 + Math.random() * 9000);
    const ticketNumber = `${cityPrefix}-2026-${randomTicketSeq}`;

    // Citizen Name Masking for Privacy Shield (Requirement 7)
    const nameParts = req.user.name.split(' ');
    const maskedName = `${nameParts[0]} ${nameParts[1] ? nameParts[1][0] : ''}****`;

    // 4. AI-Based Complaint Verification (Content & Authenticity)
    const contentAssessment = AiVerificationService.verifyComplaintContent({
      title: data.title,
      description: data.description,
      category: data.category,
      lat: data.lat,
      lng: data.lng,
      cityName: city.name,
      approxPeopleAffected: data.approxPeopleAffected,
      hasMedia: (data.mediaItems && data.mediaItems.length > 0) || (data.mediaUrls && data.mediaUrls.length > 0),
    });

    // 5. Problem Severity AI (Urgency, Public Safety, Affected Population)
    const severityAssessment = AiSeverityService.evaluateSeverity({
      title: data.title,
      description: data.description,
      category: data.category,
      approxPeopleAffected: data.approxPeopleAffected,
      locality: data.locality,
      landmark: data.landmark,
      userReportedSeverity: data.severity,
    });

    const severityRanks: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1 };
    const aiRank = severityRanks[severityAssessment.severity] || 2;
    const userRank = severityRanks[data.severity || 'medium'] || 2;
    const finalSeverity = severityAssessment.isSafetyRisk || aiRank > userRank
      ? severityAssessment.severity
      : (data.severity || severityAssessment.severity);

    const initialStatus = contentAssessment.isSuspicious ? 'under_review' : 'submitted';

    const problem = await prisma.problem.create({
      data: {
        ticketNumber,
        title: data.title,
        description: data.description,
        category: data.category,
        severity: finalSeverity,
        status: initialStatus,
        lat: data.lat,
        lng: data.lng,
        address: data.address,
        landmark: data.landmark,
        locality: data.locality,
        ward: data.ward,
        cityId: city.id,
        approxPeopleAffected: data.approxPeopleAffected,
        reporterId: req.user.id,
        reporterNameMasked: maskedName,
        departmentId: department?.id,
        upvotesCount: 1, // Author initial upvote
      },
    });

    // Save initial upvote
    await prisma.problemVote.create({
      data: {
        problemId: problem.id,
        userId: req.user.id,
      },
    });

    // Save media records with live verification metadata
    let hasLiveVerifiedEvidence = false;
    if (data.mediaItems && Array.isArray(data.mediaItems) && data.mediaItems.length > 0) {
      await prisma.problemMedia.createMany({
        data: data.mediaItems.map((item: any) => {
          if (item.isLiveCapture) hasLiveVerifiedEvidence = true;
          return {
            problemId: problem.id,
            url: item.url,
            mediaType: item.url.includes('.mp4') ? 'video' : 'image',
            filename: item.filename,
            sizeBytes: item.sizeBytes,
            isLiveCapture: !!item.isLiveCapture,
            capturedAt: item.capturedAt ? new Date(item.capturedAt) : null,
            capturedLat: item.capturedLat,
            capturedLng: item.capturedLng,
            capturedAccuracy: item.capturedAccuracy,
            sha256Hash: item.sha256Hash,
            aiFraudScore: item.aiFraudScore,
            aiAnalysisJson: item.aiAssessment ? JSON.stringify(item.aiAssessment) : null,
            verificationStatus: item.verificationStatus || (item.isLiveCapture ? 'verified' : 'unverified'),
          };
        }),
      });
    } else if (data.mediaUrls && data.mediaUrls.length > 0) {
      await prisma.problemMedia.createMany({
        data: data.mediaUrls.map((url: string) => ({
          problemId: problem.id,
          url,
          mediaType: url.includes('.mp4') ? 'video' : 'image',
          isLiveCapture: false,
          verificationStatus: 'unverified',
        })),
      });
    }

    // Initial Audit Timeline Entry (Requirement 14)
    const verificationNote = hasLiveVerifiedEvidence
      ? 'Citizen attached cryptographically sealed live camera evidence with verified GPS geolocation.'
      : 'Citizen submitted grievance report. Media unverified (gallery source).';

    await prisma.problemStatusHistory.create({
      data: {
        problemId: problem.id,
        status: initialStatus,
        title: 'Problem Report Logged',
        description: `Citizen submitted grievance with location coordinates. ${verificationNote} Auto-routed to ${department ? department.name : 'Central Triage Cell'}.`,
        actorRole: 'Citizen',
        actorName: maskedName,
        actorUserId: req.user.id,
      },
    });

    if (contentAssessment.isSuspicious) {
      await prisma.problemStatusHistory.create({
        data: {
          problemId: problem.id,
          status: 'under_review',
          title: 'Flagged by AI Verification for Manual Officer Review',
          description: `${contentAssessment.summary} Flagged factors: ${contentAssessment.riskFactors.join(', ')}. Preserved for officer inspection without auto-rejection.`,
          actorRole: 'AI Verification Engine',
          actorName: 'AI Grievance Auditor',
        },
      });
    }

    if (severityAssessment.isSafetyRisk) {
      await prisma.problemStatusHistory.create({
        data: {
          problemId: problem.id,
          status: initialStatus,
          title: 'Priority Elevated to Critical by Problem Severity AI',
          description: `Immediate life-safety hazard detected: ${severityAssessment.factors.join(', ')}. Escalated priority with emergency SLA resolution window.`,
          actorRole: 'AI Severity Engine',
          actorName: 'Safety Risk Classifier',
        },
      });
    }

    // Auto-assignment & SLA Deadline Engine
    let assignedProblem: any = problem;
    try {
      const autoAssigned = await AssignmentService.autoAssignComplaint(problem.id);
      if (autoAssigned) assignedProblem = autoAssigned;
    } catch (assignErr) {
      console.warn('Auto-assignment notice:', assignErr);
    }

    return sendSuccess(
      res,
      {
        ...assignedProblem,
        ticketNumber,
      },
      `Report registered successfully under Ticket #${ticketNumber}`,
      201
    );
  }

  static async getProblems(req: Request, res: Response) {
    const {
      cityId,
      category,
      status,
      severity,
      locality,
      searchQuery,
      sortBy,
      onlyMyReports,
      onlyUpvoted,
      lat,
      lng,
      radiusMeters,
    } = req.query as any;

    const where: any = {};

    if (cityId && cityId !== 'all') {
      where.cityId = cityId.toLowerCase();
    }

    if (category && category !== 'all') {
      where.category = category;
    }

    if (status && status !== 'all') {
      where.status = status;
    }

    if (severity && severity !== 'all') {
      where.severity = severity;
    }

    if (locality) {
      where.locality = { contains: locality };
    }

    if (searchQuery) {
      where.OR = [
        { title: { contains: searchQuery } },
        { description: { contains: searchQuery } },
        { ticketNumber: { contains: searchQuery } },
        { address: { contains: searchQuery } },
      ];
    }

    if (onlyMyReports === 'true' && req.user) {
      where.reporterId = req.user.id;
    }

    if (onlyUpvoted === 'true' && req.user) {
      where.votes = {
        some: { userId: req.user.id },
      };
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sortBy === 'upvotes') orderBy = { upvotesCount: 'desc' };
    if (sortBy === 'pending') orderBy = { createdAt: 'asc' };

    let problems = await prisma.problem.findMany({
      where,
      include: {
        media: true,
        city: true,
        department: true,
        votes: req.user ? { where: { userId: req.user.id } } : false,
      },
      orderBy,
    });

    // Optional Radius Filter
    if (lat && lng && radiusMeters) {
      const targetLat = parseFloat(lat);
      const targetLng = parseFloat(lng);
      const maxMeters = parseFloat(radiusMeters);

      problems = problems.filter((p) => {
        const dist = calculateDistanceMeters(targetLat, targetLng, p.lat, p.lng);
        return dist <= maxMeters;
      });
    }

    const formatted = problems.map((p) => ({
      id: p.id,
      ticketNumber: p.ticketNumber,
      title: p.title,
      description: p.description,
      category: p.category,
      severity: p.severity,
      status: p.status,
      location: {
        lat: p.lat,
        lng: p.lng,
        address: p.address,
        landmark: p.landmark,
        locality: p.locality,
        ward: p.ward,
        city: p.city?.name || 'Bengaluru',
        state: p.city?.state || 'Karnataka',
      },
      mediaUrls: p.media.map((m) => m.url),
      mediaItems: p.media.map((m) => ({
        id: m.id,
        url: m.url,
        mediaType: m.mediaType,
        isLiveCapture: m.isLiveCapture,
        capturedAt: m.capturedAt?.toISOString(),
        sha256Hash: m.sha256Hash,
        verificationStatus: m.verificationStatus,
      })),
      approxPeopleAffected: p.approxPeopleAffected,
      reporterNameMasked: p.reporterNameMasked,
      department: p.department?.name || 'General Municipal Services',
      upvotesCount: p.upvotesCount,
      hasUserUpvoted: req.user ? (p.votes ? p.votes.length > 0 : false) : false,
      slaResolutionDeadline: p.slaResolutionDeadline?.toISOString(),
      slaNextEscalationDeadline: p.slaNextEscalationDeadline?.toISOString(),
      currentEscalationLevel: p.currentEscalationLevel,
      isEscalated: p.isEscalated,
      isSlaPaused: p.isSlaPaused,
      slaPauseReason: p.slaPauseReason,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    }));

    return sendSuccess(res, formatted);
  }

  static async getProblemById(req: Request, res: Response) {
    const { id } = req.params;

    const problem = await prisma.problem.findFirst({
      where: {
        OR: [{ id }, { ticketNumber: id }],
      },
      include: {
        media: true,
        city: true,
        department: true,
        timeline: { orderBy: { timestamp: 'asc' } },
        resolutionProof: true,
        feedback: true,
        assignedWorker: {
          include: {
            designation: true,
            supervisor: { select: { id: true, name: true, phone: true, roleLabel: true } },
          },
        },
        escalatedToUser: {
          include: { designation: true },
        },
        escalations: {
          orderBy: { escalatedAt: 'desc' },
        },
        extensionRequests: {
          include: {
            worker: { select: { id: true, name: true, roleLabel: true } },
            reviewedBy: { select: { id: true, name: true, roleLabel: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        votes: req.user ? { where: { userId: req.user.id } } : false,
      },
    });

    if (!problem) return sendError(res, 'Problem report not found', 404);

    const formatted = {
      id: problem.id,
      ticketNumber: problem.ticketNumber,
      title: problem.title,
      description: problem.description,
      category: problem.category,
      severity: problem.severity,
      status: problem.status,
      location: {
        lat: problem.lat,
        lng: problem.lng,
        address: problem.address,
        landmark: problem.landmark,
        locality: problem.locality,
        ward: problem.ward,
        city: problem.city?.name || 'Bengaluru',
        state: problem.city?.state || 'Karnataka',
      },
      mediaUrls: problem.media.map((m) => m.url),
      mediaItems: problem.media.map((m) => ({
        id: m.id,
        url: m.url,
        mediaType: m.mediaType,
        isLiveCapture: m.isLiveCapture,
        capturedAt: m.capturedAt?.toISOString(),
        capturedLat: m.capturedLat,
        capturedLng: m.capturedLng,
        capturedAccuracy: m.capturedAccuracy,
        sha256Hash: m.sha256Hash,
        aiFraudScore: m.aiFraudScore,
        aiAnalysisJson: m.aiAnalysisJson ? JSON.parse(m.aiAnalysisJson) : null,
        verificationStatus: m.verificationStatus,
      })),
      approxPeopleAffected: problem.approxPeopleAffected,
      reporterNameMasked: problem.reporterNameMasked,
      department: problem.department?.name || 'Municipal Engineering',
      departmentId: problem.departmentId,
      assignedWorkerName: problem.assignedWorker?.name,
      assignedWorkerTrade: problem.assignedWorker?.roleLabel,
      assignedWorker: problem.assignedWorker
        ? {
            id: problem.assignedWorker.id,
            name: problem.assignedWorker.name,
            phone: problem.assignedWorker.phone,
            roleLabel: problem.assignedWorker.roleLabel,
            designation: problem.assignedWorker.designation?.title,
            supervisorName: problem.assignedWorker.supervisor?.name,
          }
        : null,
      escalatedToUser: problem.escalatedToUser
        ? {
            id: problem.escalatedToUser.id,
            name: problem.escalatedToUser.name,
            roleLabel: problem.escalatedToUser.roleLabel,
            designation: problem.escalatedToUser.designation?.title,
          }
        : null,
      slaResolutionDeadline: problem.slaResolutionDeadline?.toISOString(),
      slaNextEscalationDeadline: problem.slaNextEscalationDeadline?.toISOString(),
      currentEscalationLevel: problem.currentEscalationLevel,
      isSlaPaused: problem.isSlaPaused,
      slaPauseReason: problem.slaPauseReason,
      totalPausedMinutes: problem.totalPausedMinutes,
      escalations: problem.escalations.map((e) => ({
        id: e.id,
        fromDesignation: e.fromDesignation,
        toDesignation: e.toDesignation,
        escalationLevel: e.escalationLevel,
        reason: e.reason,
        escalatedAt: e.escalatedAt.toISOString(),
      })),
      extensionRequests: problem.extensionRequests.map((ext) => ({
        id: ext.id,
        requestedHours: ext.requestedHours,
        reason: ext.reason,
        status: ext.status,
        reviewNotes: ext.reviewerRemarks,
        workerName: ext.worker?.name,
        reviewedByName: ext.reviewedBy?.name,
        createdAt: ext.createdAt.toISOString(),
        reviewedAt: ext.reviewedAt?.toISOString(),
      })),
      upvotesCount: problem.upvotesCount,
      hasUserUpvoted: req.user ? (problem.votes ? problem.votes.length > 0 : false) : false,
      isEscalated: problem.isEscalated,
      reopenReason: problem.reopenReason,
      createdAt: problem.createdAt.toISOString(),
      updatedAt: problem.updatedAt.toISOString(),
      timeline: problem.timeline.map((tl) => ({
        id: tl.id,
        status: tl.status,
        title: tl.title,
        description: tl.description,
        actorRole: tl.actorRole,
        actorName: tl.actorName,
        isPublic: tl.isPublic,
        timestamp: tl.timestamp.toISOString(),
      })),
      resolutionProof: problem.resolutionProof
        ? {
            id: problem.resolutionProof.id,
            beforeImages: JSON.parse(problem.resolutionProof.beforeImagesJson || '[]'),
            afterImages: JSON.parse(problem.resolutionProof.afterImagesJson || '[]'),
            beforeProofType: problem.resolutionProof.beforeProofType,
            afterProofType: problem.resolutionProof.afterProofType,
            beforeCapturedAt: problem.resolutionProof.beforeCapturedAt?.toISOString(),
            afterCapturedAt: problem.resolutionProof.afterCapturedAt?.toISOString(),
            beforeLat: problem.resolutionProof.beforeLat,
            beforeLng: problem.resolutionProof.beforeLng,
            afterLat: problem.resolutionProof.afterLat,
            afterLng: problem.resolutionProof.afterLng,
            beforeSha256: problem.resolutionProof.beforeSha256,
            afterSha256: problem.resolutionProof.afterSha256,
            verificationStatus: problem.resolutionProof.verificationStatus,
            verificationNotes: problem.resolutionProof.verificationNotes,
            aiResolutionScore: problem.resolutionProof.aiResolutionScore,
            aiFraudScore: problem.resolutionProof.aiFraudScore,
            aiFraudAssessment: problem.resolutionProof.aiFraudAssessment
              ? JSON.parse(problem.resolutionProof.aiFraudAssessment)
              : null,
            challengePrompt: problem.resolutionProof.challengePrompt,
            challengePassed: problem.resolutionProof.challengePassed,
            workerNotes: problem.resolutionProof.workerNotes,
            materialsUsed: problem.resolutionProof.materialsUsed,
            completedAt: problem.resolutionProof.completedAt.toISOString(),
          }
        : undefined,
      feedback: problem.feedback || undefined,
    };

    return sendSuccess(res, formatted);
  }

  static async toggleUpvote(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required to support issues', 401);

    const { id } = req.params;
    const problem = await prisma.problem.findUnique({ where: { id } });
    if (!problem) return sendError(res, 'Report not found', 404);

    const existingVote = await prisma.problemVote.findUnique({
      where: {
        problemId_userId: {
          problemId: problem.id,
          userId: req.user.id,
        },
      },
    });

    let hasUpvoted: boolean;
    let newCount: number;

    if (existingVote) {
      await prisma.problemVote.delete({ where: { id: existingVote.id } });
      newCount = Math.max(0, problem.upvotesCount - 1);
      hasUpvoted = false;
    } else {
      await prisma.problemVote.create({
        data: {
          problemId: problem.id,
          userId: req.user.id,
        },
      });
      newCount = problem.upvotesCount + 1;
      hasUpvoted = true;
    }

    await prisma.problem.update({
      where: { id: problem.id },
      data: { upvotesCount: newCount },
    });

    return sendSuccess(
      res,
      { hasUpvoted, newCount },
      hasUpvoted ? 'Upvoted report to boost priority' : 'Removed upvote'
    );
  }

  static async requestReopening(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const { id } = req.params;
    const { reason } = req.body;
    if (!reason) return sendError(res, 'Reopening reason required', 400);

    const problem = await prisma.problem.findUnique({ where: { id } });
    if (!problem) return sendError(res, 'Report not found', 404);

    const updated = await prisma.problem.update({
      where: { id },
      data: {
        status: 'reopened',
        reopenReason: reason,
        reopenedCount: problem.reopenedCount + 1,
        isEscalated: true,
      },
    });

    await prisma.problemStatusHistory.create({
      data: {
        problemId: problem.id,
        status: 'reopened',
        title: 'Citizen Requested Reopening',
        description: `Citizen reported: "${reason}". Escalated to Ward Supervising Officer.`,
        actorRole: 'Citizen',
        actorName: req.user.name,
        actorUserId: req.user.id,
      },
    });

    return sendSuccess(res, updated, 'Reopening request submitted and escalated to civic officer');
  }

  static async submitRating(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const { id } = req.params;
    const { quality, timeliness, professionalism, satisfaction, comment } = req.body;

    const problem = await prisma.problem.findUnique({
      where: { id },
      include: { resolutionProof: true },
    });

    if (!problem) return sendError(res, 'Report not found', 404);
    if (problem.status !== 'resolved' && problem.status !== 'closed') {
      return sendError(res, 'Ratings are only permitted after task is resolved.', 400);
    }

    if (!problem.assignedWorkerId) {
      return sendError(res, 'No assigned worker record for this problem', 400);
    }

    // Enforce "one rating per eligible user per task" (Requirement 11 & 16)
    const existing = await prisma.workerRating.findUnique({
      where: {
        problemId_citizenId: {
          problemId: problem.id,
          citizenId: req.user.id,
        },
      },
    });

    if (existing) {
      return sendError(res, 'You have already submitted a rating for this resolved task.', 409);
    }

    const rating = await prisma.workerRating.create({
      data: {
        problemId: problem.id,
        citizenId: req.user.id,
        workerId: problem.assignedWorkerId,
        quality: quality || 5,
        timeliness: timeliness || 5,
        professionalism: professionalism || 5,
        satisfaction: satisfaction || 5,
        comment,
      },
    });

    await prisma.workerFeedbackRecord.create({
      data: {
        problemId: problem.id,
        citizenId: req.user.id,
        workerId: problem.assignedWorkerId,
        quality: quality || 5,
        timeliness: timeliness || 5,
        professionalism: professionalism || 5,
        satisfaction: satisfaction || 5,
        comment,
      },
    });

    return sendSuccess(res, rating, 'Worker resolution evaluation recorded.');
  }

  static async disputeResolution(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const { id } = req.params;
    const { reason } = req.body;

    if (!reason || !reason.trim()) {
      return sendError(res, 'A clear reason for disputing the resolution is required.', 400);
    }

    const problem = await prisma.problem.findUnique({
      where: { id },
      include: { resolutionProof: true },
    });

    if (!problem) return sendError(res, 'Problem report not found', 404);

    if (problem.status !== 'resolved' && problem.status !== 'closed') {
      return sendError(res, 'Only resolved or closed complaints can be disputed.', 400);
    }

    // Update problem status back to reopened
    const updated = await prisma.problem.update({
      where: { id },
      data: {
        status: 'reopened',
        reopenReason: reason.trim(),
        reopenedCount: problem.reopenedCount + 1,
        isEscalated: problem.reopenedCount >= 1, // Escalate if reopened multiple times
      },
    });

    // Mark resolutionProof as disputed / needs_review
    if (problem.resolutionProof) {
      await prisma.resolutionProof.update({
        where: { id: problem.resolutionProof.id },
        data: {
          verificationStatus: 'needs_review',
          verificationNotes: `Citizen disputed resolution: "${reason.trim()}"`,
        },
      });
    }

    // Add Audit Timeline Entry
    await prisma.problemStatusHistory.create({
      data: {
        problemId: problem.id,
        status: 'reopened',
        title: 'Resolution Disputed — "Still Not Resolved"',
        description: `Citizen reported issue remains unresolved. Reason: "${reason.trim()}". Re-queued for officer review & field inspection.`,
        actorRole: 'Citizen',
        actorName: req.user.name,
        actorUserId: req.user.id,
      },
    });

    return sendSuccess(res, updated, 'Resolution disputed. Complaint has been reopened for municipal review.');
  }

  /**
   * Official Severity Override (Feature 6: Problem Severity AI)
   * Allows authorized officials and supervisors to override AI or citizen severity tier with justification.
   */
  static async overrideSeverity(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const { id } = req.params;
    const { newSeverity, reason } = req.body;

    if (!newSeverity || !['low', 'medium', 'high', 'critical'].includes(newSeverity)) {
      return sendError(res, 'Valid severity tier (low, medium, high, critical) is required', 400);
    }

    const problem = await prisma.problem.findUnique({
      where: { id },
      include: { department: true },
    });

    if (!problem) return sendError(res, 'Problem report not found', 404);

    const previousSeverity = problem.severity;

    // Recalculate SLA deadlines based on new severity
    const deadlines = await EscalationService.calculateDeadlines(
      problem.category,
      newSeverity,
      problem.departmentId
    );

    const updated = await prisma.problem.update({
      where: { id },
      data: {
        severity: newSeverity,
        slaResolutionDeadline: deadlines.resolutionDeadline,
        slaNextEscalationDeadline: deadlines.nextEscalationDeadline,
      },
    });

    // Record audit history
    await prisma.problemStatusHistory.create({
      data: {
        problemId: problem.id,
        status: problem.status,
        title: `Severity Classification Overridden to ${newSeverity.toUpperCase()}`,
        description: `Official ${req.user.name} (${req.user.roleLabel || req.user.role}) updated severity from ${previousSeverity.toUpperCase()} to ${newSeverity.toUpperCase()}. Reason: "${reason || 'Administrative adjustment'}". New SLA resolution deadline: ${deadlines.resolutionDeadline.toISOString()}.`,
        actorRole: req.user.roleLabel || req.user.role,
        actorName: req.user.name,
        actorUserId: req.user.id,
      },
    });

    return sendSuccess(res, updated, `Severity successfully adjusted to ${newSeverity.toUpperCase()}`);
  }
}
