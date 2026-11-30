import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { calculateDistanceMeters } from '../utils/geo';

export class DuplicateController {
  static async checkDuplicates(req: Request, res: Response) {
    const { title, description, category, lat, lng, cityId, maxDistanceMeters } = req.body;

    if (!category || lat === undefined || lng === undefined) {
      return sendError(res, 'category, lat, and lng are required for duplicate check', 400);
    }

    const maxDist = maxDistanceMeters || 1200; // 1.2km search radius
    const city = cityId ? cityId.toLowerCase() : 'bengaluru';

    // Find active unresolved problems in the same city
    const candidates = await prisma.problem.findMany({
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

    const matches: any[] = [];
    const inputWords = `${title || ''} ${description || ''}`
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 3);

    for (const cand of candidates) {
      const dist = calculateDistanceMeters(lat, lng, cand.lat, cand.lng);
      if (dist > maxDist) continue;

      let score = 0;
      const criteria: string[] = [];

      // Category similarity
      if (cand.category === category) {
        score += 45;
        criteria.push(`Matching Category: ${category.replace('_', ' ')}`);
      }

      // Proximity score
      if (dist < 150) {
        score += 40;
        criteria.push(`Very Close Proximity (~${dist}m away)`);
      } else if (dist < 500) {
        score += 25;
        criteria.push(`In Same Vicinity (~${dist}m away)`);
      } else {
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
    return sendSuccess(res, matches);
  }

  /**
   * Administrator Merge Reports Functionality (Requirement 10)
   * Merges a duplicate problem into a master problem, preserving original report ID,
   * audit history, and votes without double counting support.
   */
  static async mergeReports(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const { parentProblemId, duplicateProblemId, reason } = req.body;
    if (!parentProblemId || !duplicateProblemId) {
      return sendError(res, 'parentProblemId and duplicateProblemId are required', 400);
    }

    if (parentProblemId === duplicateProblemId) {
      return sendError(res, 'Cannot merge a report into itself', 400);
    }

    const [parent, duplicate] = await Promise.all([
      prisma.problem.findUnique({ where: { id: parentProblemId }, include: { votes: true } }),
      prisma.problem.findUnique({ where: { id: duplicateProblemId }, include: { votes: true } }),
    ]);

    if (!parent || !duplicate) {
      return sendError(res, 'One or both reports could not be found', 404);
    }

    // Transfer unique upvotes from duplicate to parent without double-counting
    const existingParentVoterIds = new Set(parent.votes.map((v) => v.userId));
    let transferredVotes = 0;

    for (const dupVote of duplicate.votes) {
      if (!existingParentVoterIds.has(dupVote.userId)) {
        await prisma.problemVote.create({
          data: {
            problemId: parent.id,
            userId: dupVote.userId,
          },
        });
        transferredVotes++;
      }
    }

    // Update parent upvote count
    await prisma.problem.update({
      where: { id: parent.id },
      data: {
        upvotesCount: parent.upvotesCount + transferredVotes,
      },
    });

    // Mark duplicate problem as closed/merged
    await prisma.problem.update({
      where: { id: duplicate.id },
      data: {
        status: 'closed',
        adminNotes: `Merged into Master Ticket #${parent.ticketNumber}. Reason: ${reason || 'Duplicate report'}.`,
      },
    });

    // Create ProblemMerge record
    const mergeRecord = await prisma.problemMerge.create({
      data: {
        parentProblemId: parent.id,
        mergedProblemId: duplicate.id,
        mergedByUserId: req.user.id,
        reason: reason || 'Identical public grievance site',
      },
    });

    // Append history to both tickets
    await prisma.problemStatusHistory.create({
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

    await prisma.problemStatusHistory.create({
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

    return sendSuccess(
      res,
      mergeRecord,
      `Successfully merged Ticket #${duplicate.ticketNumber} into #${parent.ticketNumber}`
    );
  }

  /**
   * Undo Merge Functionality (Feature 2: Smart Complaint Clustering)
   * Restores a previously merged complaint back to independent active status.
   */
  static async unmergeReports(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const { mergeId, parentProblemId, duplicateProblemId, reason } = req.body;

    let mergeRecord = null;
    if (mergeId) {
      mergeRecord = await prisma.problemMerge.findUnique({
        where: { id: mergeId },
        include: { parentProblem: true, mergedProblem: true },
      });
    } else if (parentProblemId && duplicateProblemId) {
      mergeRecord = await prisma.problemMerge.findFirst({
        where: { parentProblemId, mergedProblemId: duplicateProblemId },
        include: { parentProblem: true, mergedProblem: true },
      });
    } else if (duplicateProblemId) {
      mergeRecord = await prisma.problemMerge.findFirst({
        where: { mergedProblemId: duplicateProblemId },
        include: { parentProblem: true, mergedProblem: true },
      });
    }

    if (!mergeRecord) {
      return sendError(res, 'Active merge link could not be found for the specified complaints', 404);
    }

    const { parentProblem, mergedProblem } = mergeRecord;

    // Delete merge link
    await prisma.problemMerge.delete({
      where: { id: mergeRecord.id },
    });

    // Restore duplicate problem status to active
    const restoredProblem = await prisma.problem.update({
      where: { id: mergedProblem.id },
      data: {
        status: 'submitted',
        adminNotes: `Unmerged from Ticket #${parentProblem.ticketNumber} by ${req.user.name}. ${reason ? `Reason: ${reason}` : ''}`,
      },
    });

    // Audit logs for both tickets
    await prisma.problemStatusHistory.create({
      data: {
        problemId: parentProblem.id,
        status: parentProblem.status,
        title: 'Merge Undone by Municipal Official',
        description: `Ticket #${mergedProblem.ticketNumber} was unmerged from this ticket by ${req.user.name}. ${reason ? `Reason: ${reason}` : ''}`,
        actorRole: req.user.roleLabel || req.user.role,
        actorName: req.user.name,
        actorUserId: req.user.id,
      },
    });

    await prisma.problemStatusHistory.create({
      data: {
        problemId: mergedProblem.id,
        status: 'submitted',
        title: 'Ticket Restored to Active Status',
        description: `Unmerged from #${parentProblem.ticketNumber} by ${req.user.name}. Restored as an independent grievance ticket.`,
        actorRole: req.user.roleLabel || req.user.role,
        actorName: req.user.name,
        actorUserId: req.user.id,
      },
    });

    return sendSuccess(
      res,
      restoredProblem,
      `Successfully unmerged Ticket #${mergedProblem.ticketNumber} from #${parentProblem.ticketNumber}`
    );
  }

  /**
   * Smart Complaint Clustering Engine (Feature 2)
   * Detects groups of similar complaints concerning the same road, intersection, or area.
   */
  static async getClusters(req: Request, res: Response) {
    const { cityId, category, clusterRadiusMeters } = req.query as any;
    const radius = clusterRadiusMeters ? parseInt(clusterRadiusMeters) : 300; // 300m default cluster radius

    const where: any = {
      status: {
        notIn: ['resolved', 'closed', 'rejected'],
      },
    };

    if (cityId && cityId !== 'all') {
      where.cityId = cityId.toLowerCase();
    }
    if (category && category !== 'all') {
      where.category = category;
    }

    const openProblems = await prisma.problem.findMany({
      where,
      include: {
        city: true,
        media: true,
        mergesTo: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const visited = new Set<string>();
    const clusters: any[] = [];

    for (let i = 0; i < openProblems.length; i++) {
      const p1 = openProblems[i];
      if (visited.has(p1.id)) continue;

      const clusterMembers = [p1];
      visited.add(p1.id);

      for (let j = i + 1; j < openProblems.length; j++) {
        const p2 = openProblems[j];
        if (visited.has(p2.id)) continue;

        // Same category & within geographic cluster radius
        if (p1.category === p2.category) {
          const dist = calculateDistanceMeters(p1.lat, p1.lng, p2.lat, p2.lng);
          if (dist <= radius) {
            clusterMembers.push(p2);
            visited.add(p2.id);
          }
        }
      }

      // Only return groups with 2 or more related complaints
      if (clusterMembers.length >= 2) {
        // Elect primary ticket: highest upvotes, then earliest created
        clusterMembers.sort((a, b) => b.upvotesCount - a.upvotesCount || new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        const primaryTicket = clusterMembers[0];
        const secondaryTickets = clusterMembers.slice(1);

        const totalAffected = clusterMembers.reduce((sum, p) => sum + (p.approxPeopleAffected || 10), 0);
        const totalVotes = clusterMembers.reduce((sum, p) => sum + p.upvotesCount, 0);

        clusters.push({
          clusterId: `cluster-${primaryTicket.id}`,
          category: primaryTicket.category,
          locality: primaryTicket.locality,
          ward: primaryTicket.ward,
          city: primaryTicket.city.name,
          centerCoordinates: {
            lat: primaryTicket.lat,
            lng: primaryTicket.lng,
          },
          primaryTicket: {
            id: primaryTicket.id,
            ticketNumber: primaryTicket.ticketNumber,
            title: primaryTicket.title,
            description: primaryTicket.description,
            severity: primaryTicket.severity,
            status: primaryTicket.status,
            upvotesCount: primaryTicket.upvotesCount,
            createdAt: primaryTicket.createdAt.toISOString(),
            reporterNameMasked: primaryTicket.reporterNameMasked,
          },
          memberCount: clusterMembers.length,
          totalConsolidatedAffectedCitizens: totalAffected,
          totalConsolidatedVotes: totalVotes,
          memberTickets: secondaryTickets.map((sec) => ({
            id: sec.id,
            ticketNumber: sec.ticketNumber,
            title: sec.title,
            status: sec.status,
            distanceFromPrimaryMeters: calculateDistanceMeters(primaryTicket.lat, primaryTicket.lng, sec.lat, sec.lng),
            createdAt: sec.createdAt.toISOString(),
            reporterNameMasked: sec.reporterNameMasked,
          })),
        });
      }
    }

    return sendSuccess(res, clusters, `Found ${clusters.length} grievance clusters across ${openProblems.length} open complaints.`);
  }
}
