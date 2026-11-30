"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProblemController = exports.createProblemSchema = void 0;
const zod_1 = require("zod");
const prisma_1 = require("../config/prisma");
const response_1 = require("../utils/response");
const geo_1 = require("../utils/geo");
exports.createProblemSchema = zod_1.z.object({
    title: zod_1.z.string().min(5, 'Title must be at least 5 characters'),
    description: zod_1.z.string().min(10, 'Description must be at least 10 characters'),
    category: zod_1.z.string(),
    severity: zod_1.z.string().default('medium'),
    lat: zod_1.z.number(),
    lng: zod_1.z.number(),
    address: zod_1.z.string(),
    landmark: zod_1.z.string().optional(),
    locality: zod_1.z.string(),
    ward: zod_1.z.string(),
    cityId: zod_1.z.string(),
    approxPeopleAffected: zod_1.z.number().optional().default(10),
    mediaUrls: zod_1.z.array(zod_1.z.string()).optional().default([]),
});
class ProblemController {
    static async createProblem(req, res) {
        if (!req.user)
            return (0, response_1.sendError)(res, 'Authentication required to report problems', 401);
        const data = req.body;
        // 1. Boundary Guard Check (Requirement 6)
        const city = await prisma_1.prisma.city.findUnique({
            where: { id: data.cityId.toLowerCase() },
        });
        if (!city) {
            return (0, response_1.sendError)(res, `Selected city '${data.cityId}' is not registered.`, 404);
        }
        const isWithin = (0, geo_1.isCoordinateWithinBoundary)(data.lat, data.lng, {
            minLat: city.minLat,
            maxLat: city.maxLat,
            minLng: city.minLng,
            maxLng: city.maxLng,
        });
        if (!isWithin) {
            return (0, response_1.sendError)(res, `Submission blocked: The selected coordinates fall outside ${city.name} municipal boundaries. Citizens can submit reports only within their active city.`, 400);
        }
        // 2. Department Auto-Routing (Requirement 12)
        const department = await prisma_1.prisma.department.findFirst({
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
        const problem = await prisma_1.prisma.problem.create({
            data: {
                ticketNumber,
                title: data.title,
                description: data.description,
                category: data.category,
                severity: data.severity || 'medium',
                status: 'submitted',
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
        await prisma_1.prisma.problemVote.create({
            data: {
                problemId: problem.id,
                userId: req.user.id,
            },
        });
        // Save media records
        if (data.mediaUrls && data.mediaUrls.length > 0) {
            await prisma_1.prisma.problemMedia.createMany({
                data: data.mediaUrls.map((url) => ({
                    problemId: problem.id,
                    url,
                    mediaType: url.includes('.mp4') ? 'video' : 'image',
                })),
            });
        }
        // Initial Audit Timeline Entry (Requirement 14)
        await prisma_1.prisma.problemStatusHistory.create({
            data: {
                problemId: problem.id,
                status: 'submitted',
                title: 'Problem Report Logged',
                description: `Citizen submitted grievance with location coordinates. Auto-routed to ${department ? department.name : 'Central Triage Cell'}.`,
                actorRole: 'Citizen',
                actorName: maskedName,
                actorUserId: req.user.id,
            },
        });
        return (0, response_1.sendSuccess)(res, {
            ...problem,
            ticketNumber,
        }, `Report registered successfully under Ticket #${ticketNumber}`, 201);
    }
    static async getProblems(req, res) {
        const { cityId, category, status, severity, locality, searchQuery, sortBy, onlyMyReports, onlyUpvoted, lat, lng, radiusMeters, } = req.query;
        const where = {};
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
        let orderBy = { createdAt: 'desc' };
        if (sortBy === 'upvotes')
            orderBy = { upvotesCount: 'desc' };
        if (sortBy === 'pending')
            orderBy = { createdAt: 'asc' };
        let problems = await prisma_1.prisma.problem.findMany({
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
                const dist = (0, geo_1.calculateDistanceMeters)(targetLat, targetLng, p.lat, p.lng);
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
            approxPeopleAffected: p.approxPeopleAffected,
            reporterNameMasked: p.reporterNameMasked,
            department: p.department?.name || 'General Municipal Services',
            upvotesCount: p.upvotesCount,
            hasUserUpvoted: req.user ? (p.votes ? p.votes.length > 0 : false) : false,
            createdAt: p.createdAt.toISOString(),
            updatedAt: p.updatedAt.toISOString(),
        }));
        return (0, response_1.sendSuccess)(res, formatted);
    }
    static async getProblemById(req, res) {
        const { id } = req.params;
        const problem = await prisma_1.prisma.problem.findFirst({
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
                assignedWorker: true,
                votes: req.user ? { where: { userId: req.user.id } } : false,
            },
        });
        if (!problem)
            return (0, response_1.sendError)(res, 'Problem report not found', 404);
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
            approxPeopleAffected: problem.approxPeopleAffected,
            reporterNameMasked: problem.reporterNameMasked,
            department: problem.department?.name || 'Municipal Engineering',
            assignedWorkerName: problem.assignedWorker?.name,
            assignedWorkerTrade: problem.assignedWorker?.roleLabel,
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
                    beforeImages: JSON.parse(problem.resolutionProof.beforeImagesJson || '[]'),
                    afterImages: JSON.parse(problem.resolutionProof.afterImagesJson || '[]'),
                    workerNotes: problem.resolutionProof.workerNotes,
                    completedAt: problem.resolutionProof.completedAt.toISOString(),
                }
                : undefined,
            feedback: problem.feedback || undefined,
        };
        return (0, response_1.sendSuccess)(res, formatted);
    }
    static async toggleUpvote(req, res) {
        if (!req.user)
            return (0, response_1.sendError)(res, 'Authentication required to support issues', 401);
        const { id } = req.params;
        const problem = await prisma_1.prisma.problem.findUnique({ where: { id } });
        if (!problem)
            return (0, response_1.sendError)(res, 'Report not found', 404);
        const existingVote = await prisma_1.prisma.problemVote.findUnique({
            where: {
                problemId_userId: {
                    problemId: problem.id,
                    userId: req.user.id,
                },
            },
        });
        let hasUpvoted;
        let newCount;
        if (existingVote) {
            await prisma_1.prisma.problemVote.delete({ where: { id: existingVote.id } });
            newCount = Math.max(0, problem.upvotesCount - 1);
            hasUpvoted = false;
        }
        else {
            await prisma_1.prisma.problemVote.create({
                data: {
                    problemId: problem.id,
                    userId: req.user.id,
                },
            });
            newCount = problem.upvotesCount + 1;
            hasUpvoted = true;
        }
        await prisma_1.prisma.problem.update({
            where: { id: problem.id },
            data: { upvotesCount: newCount },
        });
        return (0, response_1.sendSuccess)(res, { hasUpvoted, newCount }, hasUpvoted ? 'Upvoted report to boost priority' : 'Removed upvote');
    }
    static async requestReopening(req, res) {
        if (!req.user)
            return (0, response_1.sendError)(res, 'Authentication required', 401);
        const { id } = req.params;
        const { reason } = req.body;
        if (!reason)
            return (0, response_1.sendError)(res, 'Reopening reason required', 400);
        const problem = await prisma_1.prisma.problem.findUnique({ where: { id } });
        if (!problem)
            return (0, response_1.sendError)(res, 'Report not found', 404);
        const updated = await prisma_1.prisma.problem.update({
            where: { id },
            data: {
                status: 'reopened',
                reopenReason: reason,
                reopenedCount: problem.reopenedCount + 1,
                isEscalated: true,
            },
        });
        await prisma_1.prisma.problemStatusHistory.create({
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
        return (0, response_1.sendSuccess)(res, updated, 'Reopening request submitted and escalated to civic officer');
    }
    static async submitRating(req, res) {
        if (!req.user)
            return (0, response_1.sendError)(res, 'Authentication required', 401);
        const { id } = req.params;
        const { quality, timeliness, professionalism, satisfaction, comment } = req.body;
        const problem = await prisma_1.prisma.problem.findUnique({
            where: { id },
            include: { resolutionProof: true },
        });
        if (!problem)
            return (0, response_1.sendError)(res, 'Report not found', 404);
        if (problem.status !== 'resolved' && problem.status !== 'closed') {
            return (0, response_1.sendError)(res, 'Ratings are only permitted after task is resolved.', 400);
        }
        if (!problem.assignedWorkerId) {
            return (0, response_1.sendError)(res, 'No assigned worker record for this problem', 400);
        }
        // Enforce "one rating per eligible user per task" (Requirement 11 & 16)
        const existing = await prisma_1.prisma.workerRating.findUnique({
            where: {
                problemId_citizenId: {
                    problemId: problem.id,
                    citizenId: req.user.id,
                },
            },
        });
        if (existing) {
            return (0, response_1.sendError)(res, 'You have already submitted a rating for this resolved task.', 409);
        }
        const rating = await prisma_1.prisma.workerRating.create({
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
        await prisma_1.prisma.workerFeedbackRecord.create({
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
        return (0, response_1.sendSuccess)(res, rating, 'Worker resolution evaluation recorded.');
    }
}
exports.ProblemController = ProblemController;
