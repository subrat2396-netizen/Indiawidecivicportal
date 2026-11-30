import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { sendSuccess, sendError } from '../utils/response';

export class AdminController {
  static async getWorkloadOverview(_req: Request, res: Response) {
    const departments = await prisma.department.findMany({
      include: {
        workerProfiles: {
          include: { user: true },
        },
        problems: {
          where: {
            status: { in: ['assigned', 'in_progress', 'submitted'] },
          },
        },
      },
    });

    const overview = departments.map((d) => ({
      departmentId: d.id,
      departmentName: d.name,
      code: d.code,
      activeProblemsCount: d.problems.length,
      verifiedWorkersCount: d.workerProfiles.length,
      averageWorkload: d.workerProfiles.length > 0 ? (d.problems.length / d.workerProfiles.length).toFixed(1) : 0,
    }));

    return sendSuccess(res, overview);
  }

  static async getPendingAccreditations(_req: Request, res: Response) {
    const pendingUsers = await prisma.user.findMany({
      where: {
        verificationStatus: 'pending',
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        roleLabel: true,
        departmentId: true,
        employeeId: true,
        idProofType: true,
        idProofMasked: true,
        verificationSubmittedAt: true,
      },
    });

    return sendSuccess(res, pendingUsers);
  }

  static async approveAccreditation(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const { userId } = req.params;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { workerProfile: true },
    });

    if (!user) return sendError(res, 'User record not found', 404);

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        verificationStatus: 'verified',
        verifiedAt: new Date(),
        roleLabel: user.role.replace('worker_', 'Certified ').toUpperCase(),
      },
    });

    if (user.workerProfile) {
      await prisma.workerProfile.update({
        where: { id: user.workerProfile.id },
        data: { isAvailable: true },
      });
    }

    // Append Audit Log
    await prisma.auditLog.create({
      data: {
        action: 'WORKER_ACCREDITATION_APPROVED',
        targetId: user.id,
        targetType: 'user',
        actorName: req.user.name,
        actorRole: req.user.roleLabel,
        actorUserId: req.user.id,
        details: `Approved credentials and trade certification for ${user.name} (${user.role}).`,
      },
    });

    return sendSuccess(res, updated, `Accreditation approved for ${user.name}`);
  }

  static async getAuditLogs(_req: Request, res: Response) {
    const logs = await prisma.auditLog.findMany({
      orderBy: { timestamp: 'desc' },
      take: 100,
    });
    return sendSuccess(res, logs);
  }
}
