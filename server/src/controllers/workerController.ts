import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { sendSuccess, sendError } from '../utils/response';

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

  static async uploadProof(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const { id } = req.params;
    const { beforeImages, afterImages, workerNotes, materialsUsed } = req.body;

    const task = await prisma.problem.findUnique({ where: { id } });
    if (!task) return sendError(res, 'Task not found', 404);

    // Create or update ResolutionProof
    await prisma.resolutionProof.upsert({
      where: { problemId: task.id },
      update: {
        beforeImagesJson: JSON.stringify(beforeImages || []),
        afterImagesJson: JSON.stringify(afterImages || []),
        workerNotes: workerNotes || 'Repair verified by field supervisor.',
        materialsUsed,
        completedAt: new Date(),
      },
      create: {
        problemId: task.id,
        beforeImagesJson: JSON.stringify(beforeImages || []),
        afterImagesJson: JSON.stringify(afterImages || []),
        workerNotes: workerNotes || 'Repair verified by field supervisor.',
        materialsUsed,
        completedAt: new Date(),
      },
    });

    const updated = await prisma.problem.update({
      where: { id },
      data: { status: 'resolved' },
    });

    await prisma.problemStatusHistory.create({
      data: {
        problemId: task.id,
        status: 'resolved',
        title: 'Work Completed & Photographic Proof Submitted',
        description: workerNotes || 'Before and after photographs uploaded by field crew.',
        actorRole: 'Field Worker',
        actorName: req.user.name,
        actorUserId: req.user.id,
      },
    });

    return sendSuccess(res, updated, 'Resolution evidence uploaded successfully');
  }
}
