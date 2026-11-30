"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DuplicateController = void 0;
const prisma_1 = require("../config/prisma");
const response_1 = require("../utils/response");
const geo_1 = require("../utils/geo");
class DuplicateController {
    static async checkDuplicates(req, res) {
        const { title, description, category, lat, lng, cityId, maxDistanceMeters } = req.body;
        if (!category || lat === undefined || lng === undefined) {
            return (0, response_1.sendError)(res, 'category, lat, and lng are required for duplicate check', 400);
        }
        const maxDist = maxDistanceMeters || 1200; // 1.2km search radius
        const city = cityId ? cityId.toLowerCase() : 'bengaluru';
        // Find active unresolved problems in the same city
        const candidates = await prisma_1.prisma.problem.findMany({
            where: {
                cityId: city,
                status: {
                    notIn: ['resolved', 'closed', 'rejected'],
                },
            },
            include: {
                media: true,
                city: true,
            },
        });
        const matches = [];
        const inputWords = `${title || ''} ${description || ''}`
            .toLowerCase()
            .split(/\W+/)
            .filter((w) => w.length > 3);
        for (const cand of candidates) {
            const dist = (0, geo_1.calculateDistanceMeters)(lat, lng, cand.lat, cand.lng);
            if (dist > maxDist)
                continue;
            let score = 0;
            const criteria = [];
            // Category similarity
            if (cand.category === category) {
                score += 45;
                criteria.push(`Matching Category: ${category.replace('_', ' ')}`);
            }
            // Proximity score
            if (dist < 150) {
                score += 40;
                criteria.push(`Very Close Proximity (~${dist}m away)`);
            }
            else if (dist < 500) {
                score += 25;
                criteria.push(`In Same Vicinity (~${dist}m away)`);
            }
            else {
                score += 10;
                criteria.push(`Same Ward/Neighborhood (~${dist}m away)`);
            }
            // Keyword token overlap
            const candWords = `${cand.title} ${cand.description}`
                .toLowerCase()
                .split(/\W+/)
                .filter((w) => w.length > 3);
            const commonWords = inputWords.filter((w) => candWords.includes(w));
            if (commonWords.length >= 2) {
                score += Math.min(25, commonWords.length * 8);
                criteria.push(`Matching Terms: "${commonWords.slice(0, 3).join(', ')}"`);
            }
            if (score >= 40) {
                matches.push({
                    report: {
                        id: cand.id,
                        ticketNumber: cand.ticketNumber,
                        title: cand.title,
                        description: cand.description,
                        category: cand.category,
                        severity: cand.severity,
                        status: cand.status,
                        location: {
                            lat: cand.lat,
                            lng: cand.lng,
                            address: cand.address,
                            locality: cand.locality,
                            ward: cand.ward,
                            city: cand.city.name,
                        },
                        mediaUrls: cand.media.map((m) => m.url),
                        upvotesCount: cand.upvotesCount,
                        createdAt: cand.createdAt.toISOString(),
                    },
                    similarityScore: Math.min(98, score),
                    distanceInMeters: dist,
                    matchingCriteria: criteria,
                });
            }
        }
        matches.sort((a, b) => b.similarityScore - a.similarityScore);
        return (0, response_1.sendSuccess)(res, matches);
    }
    /**
     * Administrator Merge Reports Functionality (Requirement 10)
     * Merges a duplicate problem into a master problem, preserving original report ID,
     * audit history, and votes without double counting support.
     */
    static async mergeReports(req, res) {
        if (!req.user)
            return (0, response_1.sendError)(res, 'Authentication required', 401);
        const { parentProblemId, duplicateProblemId, reason } = req.body;
        if (!parentProblemId || !duplicateProblemId) {
            return (0, response_1.sendError)(res, 'parentProblemId and duplicateProblemId are required', 400);
        }
        if (parentProblemId === duplicateProblemId) {
            return (0, response_1.sendError)(res, 'Cannot merge a report into itself', 400);
        }
        const [parent, duplicate] = await Promise.all([
            prisma_1.prisma.problem.findUnique({ where: { id: parentProblemId }, include: { votes: true } }),
            prisma_1.prisma.problem.findUnique({ where: { id: duplicateProblemId }, include: { votes: true } }),
        ]);
        if (!parent || !duplicate) {
            return (0, response_1.sendError)(res, 'One or both reports could not be found', 404);
        }
        // Transfer unique upvotes from duplicate to parent without double-counting
        const existingParentVoterIds = new Set(parent.votes.map((v) => v.userId));
        let transferredVotes = 0;
        for (const dupVote of duplicate.votes) {
            if (!existingParentVoterIds.has(dupVote.userId)) {
                await prisma_1.prisma.problemVote.create({
                    data: {
                        problemId: parent.id,
                        userId: dupVote.userId,
                    },
                });
                transferredVotes++;
            }
        }
        // Update parent upvote count
        await prisma_1.prisma.problem.update({
            where: { id: parent.id },
            data: {
                upvotesCount: parent.upvotesCount + transferredVotes,
            },
        });
        // Mark duplicate problem as closed/merged
        await prisma_1.prisma.problem.update({
            where: { id: duplicate.id },
            data: {
                status: 'closed',
                adminNotes: `Merged into Master Ticket #${parent.ticketNumber}. Reason: ${reason || 'Duplicate report'}.`,
            },
        });
        // Create ProblemMerge record
        const mergeRecord = await prisma_1.prisma.problemMerge.create({
            data: {
                parentProblemId: parent.id,
                mergedProblemId: duplicate.id,
                mergedByUserId: req.user.id,
                reason: reason || 'Identical public grievance site',
            },
        });
        // Append history to both tickets
        await prisma_1.prisma.problemStatusHistory.create({
            data: {
                problemId: parent.id,
                status: parent.status,
                title: 'Duplicate Report Merged',
                description: `Ticket #${duplicate.ticketNumber} was merged into this master ticket. ${transferredVotes} citizen upvotes consolidated.`,
                actorRole: req.user.roleLabel,
                actorName: req.user.name,
                actorUserId: req.user.id,
            },
        });
        await prisma_1.prisma.problemStatusHistory.create({
            data: {
                problemId: duplicate.id,
                status: 'closed',
                title: 'Closed as Duplicate',
                description: `Consolidated into primary Ticket #${parent.ticketNumber}. All future updates track on primary ticket.`,
                actorRole: req.user.roleLabel,
                actorName: req.user.name,
                actorUserId: req.user.id,
            },
        });
        return (0, response_1.sendSuccess)(res, mergeRecord, `Successfully merged Ticket #${duplicate.ticketNumber} into #${parent.ticketNumber}`);
    }
}
exports.DuplicateController = DuplicateController;
