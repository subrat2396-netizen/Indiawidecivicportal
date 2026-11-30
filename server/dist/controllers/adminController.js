"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminController = void 0;
const prisma_1 = require("../config/prisma");
const response_1 = require("../utils/response");
class AdminController {
    static async getWorkloadOverview(_req, res) {
        const departments = await prisma_1.prisma.department.findMany({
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
        return (0, response_1.sendSuccess)(res, overview);
    }
    static async getPendingAccreditations(_req, res) {
        const pendingUsers = await prisma_1.prisma.user.findMany({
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
        return (0, response_1.sendSuccess)(res, pendingUsers);
    }
    static async approveAccreditation(req, res) {
        if (!req.user)
            return (0, response_1.sendError)(res, 'Authentication required', 401);
        const { userId } = req.params;
        const user = await prisma_1.prisma.user.findUnique({
            where: { id: userId },
            include: { workerProfile: true },
        });
        if (!user)
            return (0, response_1.sendError)(res, 'User record not found', 404);
        const updated = await prisma_1.prisma.user.update({
            where: { id: userId },
            data: {
                verificationStatus: 'verified',
                verifiedAt: new Date(),
                roleLabel: user.role.replace('worker_', 'Certified ').toUpperCase(),
            },
        });
        if (user.workerProfile) {
            await prisma_1.prisma.workerProfile.update({
                where: { id: user.workerProfile.id },
                data: { isAvailable: true },
            });
        }
        // Append Audit Log
        await prisma_1.prisma.auditLog.create({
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
        return (0, response_1.sendSuccess)(res, updated, `Accreditation approved for ${user.name}`);
    }
    static async getAuditLogs(_req, res) {
        const logs = await prisma_1.prisma.auditLog.findMany({
            orderBy: { timestamp: 'desc' },
            take: 100,
        });
        return (0, response_1.sendSuccess)(res, logs);
    }
}
exports.AdminController = AdminController;
