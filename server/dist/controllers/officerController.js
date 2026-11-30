"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OfficerController = void 0;
const prisma_1 = require("../config/prisma");
const response_1 = require("../utils/response");
class OfficerController {
    static async getTriageQueue(req, res) {
        const queue = await prisma_1.prisma.problem.findMany({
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
        return (0, response_1.sendSuccess)(res, formatted);
    }
    static async verifyAndDispatch(req, res) {
        if (!req.user)
            return (0, response_1.sendError)(res, 'Authentication required', 401);
        const { id } = req.params;
        const { targetDepartmentId, targetSeverity, assignedWorkerId } = req.body;
        const problem = await prisma_1.prisma.problem.findUnique({ where: { id } });
        if (!problem)
            return (0, response_1.sendError)(res, 'Report not found', 404);
        const worker = await prisma_1.prisma.user.findUnique({
            where: { id: assignedWorkerId },
            include: { workerProfile: true },
        });
        if (!worker || worker.verificationStatus !== 'verified') {
            return (0, response_1.sendError)(res, 'Selected worker is not verified or accredited for dispatch.', 400);
        }
        const updated = await prisma_1.prisma.problem.update({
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
            await prisma_1.prisma.workerProfile.update({
                where: { id: worker.workerProfile.id },
                data: { currentWorkload: worker.workerProfile.currentWorkload + 1 },
            });
        }
        await prisma_1.prisma.problemStatusHistory.create({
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
        await prisma_1.prisma.auditLog.create({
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
        return (0, response_1.sendSuccess)(res, updated, 'Problem verified and dispatched to field crew');
    }
    static async rejectProblem(req, res) {
        if (!req.user)
            return (0, response_1.sendError)(res, 'Authentication required', 401);
        const { id } = req.params;
        const { reason } = req.body;
        const problem = await prisma_1.prisma.problem.findUnique({ where: { id } });
        if (!problem)
            return (0, response_1.sendError)(res, 'Report not found', 404);
        const updated = await prisma_1.prisma.problem.update({
            where: { id },
            data: {
                status: 'rejected',
                adminNotes: reason,
            },
        });
        await prisma_1.prisma.problemStatusHistory.create({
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
        return (0, response_1.sendSuccess)(res, updated, 'Problem rejected with recorded reason');
    }
    static async getAvailableWorkers(_req, res) {
        const workers = await prisma_1.prisma.user.findMany({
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
        return (0, response_1.sendSuccess)(res, formatted);
    }
}
exports.OfficerController = OfficerController;
