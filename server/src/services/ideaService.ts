import { prisma } from '../config/prisma';
import { NotificationService } from './notificationService';
import { calculateDistanceMeters } from '../utils/geo';

export interface CreateIdeaInput {
  title: string;
  description: string;
  category: string;
  ideaType?: 'improvement' | 'resource_reuse' | 'facility_upgrade';
  cityId: string;
  state?: string;
  district?: string;
  locality: string;
  address?: string;
  lat?: number;
  lng?: number;
  problemAddressed?: string;
  proposedSolution?: string;
  expectedBenefits?: string;
  estimatedPeopleBenefited?: number;
  isAuthorAnonymous?: boolean;
  mediaUrls?: string[];
  resourceDetails?: {
    resourceName: string;
    resourceType: string;
    currentCondition: string;
    appearsUnused?: boolean;
    currentApparentUse?: string;
    proposedAlternativeUse: string;
    expectedCommunityBenefit: string;
  };
}

export class IdeaService {
  /**
   * Generates unique Idea ticket number e.g. IDEA-LKO-2026-8812
   */
  static generateIdeaNumber(cityName: string): string {
    const prefix = cityName.slice(0, 3).toUpperCase();
    const randomSeq = Math.floor(1000 + Math.random() * 9000);
    return `IDEA-${prefix}-2026-${randomSeq}`;
  }

  /**
   * Similar Idea Detection (Part 11.B)
   * Discovers existing ideas in the same city/locality/category by keyword overlap & proximity
   */
  static async checkSimilarIdeas(params: {
    title: string;
    description: string;
    category: string;
    cityId: string;
    locality?: string;
  }) {
    const cityKey = params.cityId.toLowerCase();
    const candidates = await prisma.idea.findMany({
      where: {
        cityId: cityKey,
        category: params.category,
        status: { not: 'rejected' },
      },
      include: {
        media: true,
        author: true,
      },
      take: 20,
    });

    const inputTokens = `${params.title} ${params.description}`
      .toLowerCase()
      .split(/\W+/)
      .filter((t) => t.length > 3);

    const matches: any[] = [];

    for (const cand of candidates) {
      const candTokens = `${cand.title} ${cand.description} ${cand.locality}`
        .toLowerCase()
        .split(/\W+/)
        .filter((t) => t.length > 3);

      const common = inputTokens.filter((t) => candTokens.includes(t));
      let score = 0;
      const reasons: string[] = [];

      // Category match
      if (cand.category === params.category) {
        score += 35;
        reasons.push('Same category of civic improvement');
      }

      // Locality match
      if (params.locality && cand.locality.toLowerCase() === params.locality.toLowerCase()) {
        score += 30;
        reasons.push(`Same locality/ward (${cand.locality})`);
      }

      // Keyword overlap
      if (common.length >= 2) {
        score += Math.min(35, common.length * 8);
        reasons.push(`Matching concepts: "${common.slice(0, 3).join(', ')}"`);
      }

      if (score >= 45) {
        matches.push({
          idea: {
            id: cand.id,
            ideaNumber: cand.ideaNumber,
            title: cand.title,
            description: cand.description,
            category: cand.category,
            ideaType: cand.ideaType,
            status: cand.status,
            locality: cand.locality,
            upvotesCount: cand.upvotesCount,
            commentsCount: cand.commentsCount,
            mediaUrls: cand.media.map((m) => m.url),
            createdAt: cand.createdAt.toISOString(),
          },
          similarityScore: Math.min(95, score),
          reasons,
        });
      }
    }

    matches.sort((a, b) => b.similarityScore - a.similarityScore);
    return matches.slice(0, 5);
  }

  /**
   * Submits a new community improvement idea or public resource reuse proposal
   */
  static async createIdea(input: CreateIdeaInput, authorUser: any) {
    const city = await prisma.city.findUnique({
      where: { id: input.cityId.toLowerCase() },
    });

    if (!city) {
      throw new Error(`City '${input.cityId}' is not registered.`);
    }

    // Auto-route target municipal department by category
    const deptCategoryMap: Record<string, string> = {
      transport_mobility: 'roads',
      clean_energy: 'streetlights',
      waste_reduction: 'sanitation',
      accessibility: 'roads',
      parks_public_spaces: 'public_infrastructure',
      public_safety: 'streetlights',
      resource_reuse: 'general',
      other: 'general',
    };

    const targetCategory = deptCategoryMap[input.category] || 'general';
    const department = await prisma.department.findFirst({
      where: {
        cityId: city.id,
        category: targetCategory,
      },
    });

    const ideaNumber = this.generateIdeaNumber(city.name);

    // Mask author name if requested
    const nameParts = authorUser.name.split(' ');
    const maskedName = input.isAuthorAnonymous
      ? 'Concerned Citizen'
      : `${nameParts[0]} ${nameParts[1] ? nameParts[1][0] : ''}****`;

    const ideaType = input.ideaType || (input.resourceDetails ? 'resource_reuse' : 'improvement');

    const idea = await prisma.idea.create({
      data: {
        ideaNumber,
        title: input.title,
        description: input.description,
        category: input.category,
        ideaType,
        status: 'submitted',
        cityId: city.id,
        state: input.state || city.state,
        district: input.district || city.district,
        locality: input.locality,
        address: input.address,
        lat: input.lat,
        lng: input.lng,
        problemAddressed: input.problemAddressed,
        proposedSolution: input.proposedSolution,
        expectedBenefits: input.expectedBenefits,
        estimatedPeopleBenefited: input.estimatedPeopleBenefited || 50,
        authorId: authorUser.id,
        authorNameMasked: maskedName,
        authorRole: authorUser.roleLabel || authorUser.role,
        isAuthorAnonymous: !!input.isAuthorAnonymous,
        departmentId: department?.id,
        upvotesCount: 1, // Author initial support
      },
      include: {
        department: true,
        city: true,
      },
    });

    // Save initial upvote
    await prisma.ideaVote.create({
      data: {
        ideaId: idea.id,
        userId: authorUser.id,
      },
    });

    // Save Government Resource Details if resource reuse proposal
    if (input.resourceDetails) {
      await prisma.governmentResourceDetail.create({
        data: {
          ideaId: idea.id,
          resourceName: input.resourceDetails.resourceName,
          resourceType: input.resourceDetails.resourceType,
          currentCondition: input.resourceDetails.currentCondition,
          appearsUnused: input.resourceDetails.appearsUnused !== undefined ? input.resourceDetails.appearsUnused : true,
          currentApparentUse: input.resourceDetails.currentApparentUse,
          proposedAlternativeUse: input.resourceDetails.proposedAlternativeUse,
          expectedCommunityBenefit: input.resourceDetails.expectedCommunityBenefit,
          verificationStatus: 'pending_verification',
        },
      });
    }

    // Save supporting media if provided
    if (input.mediaUrls && input.mediaUrls.length > 0) {
      await prisma.ideaMedia.createMany({
        data: input.mediaUrls.map((url) => ({
          ideaId: idea.id,
          url,
          mediaType: url.includes('.mp4') ? 'video' : 'image',
        })),
      });
    }

    // Record initial status history
    const initialNote = input.resourceDetails
      ? `Public asset reuse proposal submitted. Asset: "${input.resourceDetails.resourceName}". Dispatched for official property verification.`
      : `Citizen improvement idea submitted for ${city.name}. Routed to ${department ? department.name : 'Urban Planning Cell'}.`;

    await prisma.ideaStatusHistory.create({
      data: {
        ideaId: idea.id,
        status: 'submitted',
        title: input.resourceDetails ? 'Government Resource Reuse Proposal Logged' : 'Community Improvement Idea Logged',
        description: initialNote,
        actorRole: authorUser.roleLabel || authorUser.role,
        actorName: authorUser.name,
        actorUserId: authorUser.id,
      },
    });

    return idea;
  }

  /**
   * Retrieves ideas with multi-dimensional filtering, searching, and sorting
   */
  static async getIdeas(query: {
    cityId?: string;
    district?: string;
    locality?: string;
    category?: string;
    ideaType?: string;
    status?: string;
    searchQuery?: string;
    sortBy?: 'most_upvoted' | 'most_discussed' | 'recent';
    onlyMyIdeas?: boolean;
    userId?: string;
  }) {
    const where: any = {};

    if (query.cityId && query.cityId !== 'all') {
      where.cityId = query.cityId.toLowerCase();
    }
    if (query.category && query.category !== 'all') {
      where.category = query.category;
    }
    if (query.ideaType && query.ideaType !== 'all') {
      where.ideaType = query.ideaType;
    }
    if (query.status && query.status !== 'all') {
      where.status = query.status;
    }
    if (query.locality && query.locality !== 'all') {
      where.locality = query.locality;
    }
    if (query.onlyMyIdeas && query.userId) {
      where.authorId = query.userId;
    }

    if (query.searchQuery) {
      const term = query.searchQuery.trim();
      where.OR = [
        { title: { contains: term } },
        { description: { contains: term } },
        { locality: { contains: term } },
        { proposedSolution: { contains: term } },
      ];
    }

    let orderBy: any = { createdAt: 'desc' };
    if (query.sortBy === 'most_upvoted') {
      orderBy = { upvotesCount: 'desc' };
    } else if (query.sortBy === 'most_discussed') {
      orderBy = { commentsCount: 'desc' };
    }

    const ideas = await prisma.idea.findMany({
      where,
      include: {
        media: true,
        resourceDetails: true,
        department: true,
        city: true,
        _count: {
          select: {
            votes: true,
            comments: true,
            saves: true,
          },
        },
      },
      orderBy,
    });

    return ideas.map((idea) => ({
      id: idea.id,
      ideaNumber: idea.ideaNumber,
      title: idea.title,
      description: idea.description,
      category: idea.category,
      ideaType: idea.ideaType,
      status: idea.status,
      city: idea.city.name,
      district: idea.district,
      locality: idea.locality,
      address: idea.address,
      lat: idea.lat,
      lng: idea.lng,
      problemAddressed: idea.problemAddressed,
      proposedSolution: idea.proposedSolution,
      expectedBenefits: idea.expectedBenefits,
      estimatedPeopleBenefited: idea.estimatedPeopleBenefited,
      authorNameMasked: idea.authorNameMasked,
      authorRole: idea.authorRole,
      upvotesCount: idea.upvotesCount,
      commentsCount: idea.commentsCount,
      savesCount: idea.savesCount,
      departmentName: idea.department?.name,
      officialReviewNotes: idea.officialReviewNotes,
      rejectionReason: idea.rejectionReason,
      estimatedCost: idea.estimatedCost,
      implementedAt: idea.implementedAt?.toISOString(),
      implementationNotes: idea.implementationNotes,
      hasResourceReuse: !!idea.resourceDetails,
      resourceDetails: idea.resourceDetails,
      mediaUrls: idea.media.map((m) => m.url),
      createdAt: idea.createdAt.toISOString(),
      updatedAt: idea.updatedAt.toISOString(),
    }));
  }

  /**
   * Retrieves single idea with discussion comments, timeline, and current user interaction state
   */
  static async getIdeaById(id: string, currentUserId?: string) {
    const idea = await prisma.idea.findUnique({
      where: { id },
      include: {
        media: true,
        resourceDetails: true,
        department: true,
        city: true,
        timeline: {
          orderBy: { timestamp: 'desc' },
        },
        comments: {
          where: { parentId: null },
          include: {
            replies: {
              orderBy: { createdAt: 'asc' },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        linkedProblem: {
          select: {
            id: true,
            ticketNumber: true,
            title: true,
            status: true,
            severity: true,
          },
        },
      },
    });

    if (!idea) return null;

    let hasUpvoted = false;
    let hasSaved = false;

    if (currentUserId) {
      const [vote, save] = await Promise.all([
        prisma.ideaVote.findUnique({
          where: {
            ideaId_userId: { ideaId: idea.id, userId: currentUserId },
          },
        }),
        prisma.ideaSave.findUnique({
          where: {
            ideaId_userId: { ideaId: idea.id, userId: currentUserId },
          },
        }),
      ]);
      hasUpvoted = !!vote;
      hasSaved = !!save;
    }

    return {
      ...idea,
      hasUpvoted,
      hasSaved,
      mediaUrls: idea.media.map((m) => m.url),
    };
  }

  /**
   * Upvote System (Part 7)
   * Toggles upvote per authenticated user with database-level uniqueness constraint
   */
  static async toggleUpvote(ideaId: string, userId: string) {
    const idea = await prisma.idea.findUnique({ where: { id: ideaId } });
    if (!idea) throw new Error('Idea not found');

    const existingVote = await prisma.ideaVote.findUnique({
      where: {
        ideaId_userId: { ideaId, userId },
      },
    });

    if (existingVote) {
      // Remove upvote
      await prisma.ideaVote.delete({
        where: { id: existingVote.id },
      });

      const updated = await prisma.idea.update({
        where: { id: ideaId },
        data: { upvotesCount: Math.max(0, idea.upvotesCount - 1) },
      });

      return { hasUpvoted: false, upvotesCount: updated.upvotesCount };
    } else {
      // Add upvote
      await prisma.ideaVote.create({
        data: { ideaId, userId },
      });

      const updated = await prisma.idea.update({
        where: { id: ideaId },
        data: { upvotesCount: idea.upvotesCount + 1 },
      });

      // Notify idea author if voter is not the author
      if (idea.authorId !== userId) {
        await NotificationService.send({
          userId: idea.authorId,
          type: 'idea_upvote',
          title: 'Your Idea Received an Upvote!',
          message: `A community member supported your idea "${idea.title.slice(0, 40)}...". Total votes: ${updated.upvotesCount}.`,
          priority: 'normal',
          targetUrl: `/ideas/${idea.id}`,
        }).catch(() => {});
      }

      return { hasUpvoted: true, upvotesCount: updated.upvotesCount };
    }
  }

  /**
   * Bookmark / Save Idea (Part 11.G)
   */
  static async toggleSave(ideaId: string, userId: string) {
    const idea = await prisma.idea.findUnique({ where: { id: ideaId } });
    if (!idea) throw new Error('Idea not found');

    const existingSave = await prisma.ideaSave.findUnique({
      where: {
        ideaId_userId: { ideaId, userId },
      },
    });

    if (existingSave) {
      await prisma.ideaSave.delete({ where: { id: existingSave.id } });
      const updated = await prisma.idea.update({
        where: { id: ideaId },
        data: { savesCount: Math.max(0, idea.savesCount - 1) },
      });
      return { hasSaved: false, savesCount: updated.savesCount };
    } else {
      await prisma.ideaSave.create({
        data: { ideaId, userId },
      });
      const updated = await prisma.idea.update({
        where: { id: ideaId },
        data: { savesCount: idea.savesCount + 1 },
      });
      return { hasSaved: true, savesCount: updated.savesCount };
    }
  }

  /**
   * Comments and Community Discussion (Part 8 & 9)
   */
  static async addComment(
    ideaId: string,
    user: any,
    data: { comment: string; commentType?: string; parentId?: string }
  ) {
    const idea = await prisma.idea.findUnique({ where: { id: ideaId } });
    if (!idea) throw new Error('Idea not found');

    const cleanComment = data.comment.trim();
    if (cleanComment.length < 2) {
      throw new Error('Comment must be at least 2 characters.');
    }

    const isOfficial = ['officer', 'supervisor', 'admin', 'super_admin'].includes(user.role);
    const commentType = data.commentType || (isOfficial ? 'official_response' : 'discussion');

    const comment = await prisma.ideaComment.create({
      data: {
        ideaId,
        userId: user.id,
        authorName: user.name,
        authorRole: user.role,
        authorRoleLabel: user.roleLabel || (isOfficial ? 'Municipal Official' : 'Citizen'),
        comment: cleanComment,
        commentType,
        parentId: data.parentId || null,
        isOfficialResponse: isOfficial,
      },
    });

    // Increment comments count on idea
    await prisma.idea.update({
      where: { id: ideaId },
      data: { commentsCount: { increment: 1 } },
    });

    // Notify author if commenter is someone else
    if (idea.authorId !== user.id) {
      await NotificationService.send({
        userId: idea.authorId,
        type: 'idea_comment',
        title: isOfficial ? 'Official Response on Your Idea' : 'New Comment on Your Idea',
        message: `${user.name} commented on "${idea.title.slice(0, 40)}...": "${cleanComment.slice(0, 60)}..."`,
        priority: isOfficial ? 'high' : 'normal',
        targetUrl: `/ideas/${idea.id}`,
      }).catch(() => {});
    }

    return comment;
  }

  /**
   * Delete Comment (Author or Moderator)
   */
  static async deleteComment(commentId: string, user: any) {
    const comment = await prisma.ideaComment.findUnique({ where: { id: commentId } });
    if (!comment) throw new Error('Comment not found');

    const isModerator = ['admin', 'super_admin', 'officer'].includes(user.role);
    if (comment.userId !== user.id && !isModerator) {
      throw new Error('You do not have permission to delete this comment.');
    }

    await prisma.ideaComment.delete({ where: { id: commentId } });
    await prisma.idea.update({
      where: { id: comment.ideaId },
      data: { commentsCount: { decrement: 1 } },
    });

    return true;
  }

  /**
   * Report Inappropriate Comment (Part 11.H)
   */
  static async reportComment(commentId: string, reason: string) {
    const comment = await prisma.ideaComment.update({
      where: { id: commentId },
      data: {
        isReported: true,
        reportReason: reason || 'Flagged for community guideline violation',
      },
    });
    return comment;
  }

  /**
   * Idea Status & Review Workflow (Part 9 & 10)
   * For authorized officials and supervisors
   */
  static async updateIdeaStatus(
    ideaId: string,
    actorUser: any,
    data: {
      status: string;
      reviewNotes?: string;
      rejectionReason?: string;
      departmentId?: string;
      estimatedCost?: number;
      targetCompletionDate?: string;
      implementationNotes?: string;
      beforeImages?: string[];
      afterImages?: string[];
    }
  ) {
    const validStatuses = ['submitted', 'under_review', 'feasibility_check', 'approved', 'in_progress', 'implemented', 'rejected'];
    if (!validStatuses.includes(data.status)) {
      throw new Error(`Invalid status '${data.status}'. Must be one of: ${validStatuses.join(', ')}`);
    }

    const idea = await prisma.idea.findUnique({
      where: { id: ideaId },
      include: { resourceDetails: true },
    });
    if (!idea) throw new Error('Idea not found');

    // For government resource reuse proposals, require verification before approval
    if (idea.resourceDetails && data.status === 'approved') {
      if (idea.resourceDetails.verificationStatus !== 'ownership_verified' && idea.resourceDetails.verificationStatus !== 'verified_for_reuse') {
        throw new Error('Government resource reuse proposals require completed asset ownership and feasibility verification before official approval.');
      }
    }

    const updateData: any = {
      status: data.status,
      officialReviewNotes: data.reviewNotes || idea.officialReviewNotes,
      departmentId: data.departmentId || idea.departmentId,
    };

    if (data.status === 'rejected') {
      if (!data.rejectionReason) throw new Error('A specific reason is required when rejecting a community idea.');
      updateData.rejectionReason = data.rejectionReason;
    }

    if (data.estimatedCost !== undefined) {
      updateData.estimatedCost = data.estimatedCost;
    }

    if (data.targetCompletionDate) {
      updateData.targetCompletionDate = new Date(data.targetCompletionDate);
    }

    if (data.status === 'implemented') {
      updateData.implementedAt = new Date();
      updateData.implementationNotes = data.implementationNotes || 'Implementation completed and verified by civic administration.';
      if (data.beforeImages) updateData.beforeImagesJson = JSON.stringify(data.beforeImages);
      if (data.afterImages) updateData.afterImagesJson = JSON.stringify(data.afterImages);
    }

    const updated = await prisma.idea.update({
      where: { id: ideaId },
      data: updateData,
    });

    // Record timeline entry
    const titlesByStatus: Record<string, string> = {
      under_review: 'Official Review Commenced',
      feasibility_check: 'Technical & Financial Feasibility Study',
      approved: 'Idea Approved for Implementation',
      in_progress: 'Execution & Groundwork In Progress',
      implemented: 'Improvement Successfully Implemented',
      rejected: 'Idea Reviewed — Not Feasible at this Time',
    };

    await prisma.ideaStatusHistory.create({
      data: {
        ideaId: idea.id,
        status: data.status,
        title: titlesByStatus[data.status] || `Status Updated to ${data.status.toUpperCase()}`,
        description: data.reviewNotes || data.rejectionReason || `Updated by ${actorUser.name} (${actorUser.roleLabel || actorUser.role}).`,
        actorRole: actorUser.roleLabel || actorUser.role,
        actorName: actorUser.name,
        actorUserId: actorUser.id,
        reviewNotes: data.reviewNotes,
      },
    });

    // Notify Idea Author
    await NotificationService.send({
      userId: idea.authorId,
      type: 'idea_status_change',
      title: `Your Idea Status: ${data.status.toUpperCase()}`,
      message: `Your community improvement idea "${idea.title.slice(0, 40)}..." was updated to ${data.status}. ${data.reviewNotes ? `Notes: "${data.reviewNotes}"` : ''}`,
      priority: data.status === 'approved' || data.status === 'implemented' ? 'high' : 'normal',
      targetUrl: `/ideas/${idea.id}`,
    }).catch(() => {});

    return updated;
  }

  /**
   * Government Resource Reuse Verification (Part 5)
   * Authorized officials verify public asset ownership, current use, condition, and feasibility
   */
  static async verifyResourceDetail(
    ideaId: string,
    officialUser: any,
    data: {
      verificationStatus: 'ownership_verified' | 'under_feasibility_check' | 'verified_for_reuse' | 'rejected';
      verifiedOwnership?: string;
      verifiedCondition?: string;
      legalRestrictions?: string;
      feasibilityAssessment?: string;
      verificationNotes?: string;
    }
  ) {
    const detail = await prisma.governmentResourceDetail.findUnique({
      where: { ideaId },
      include: { idea: true },
    });

    if (!detail) throw new Error('Resource reuse detail record not found for this idea.');

    const updated = await prisma.governmentResourceDetail.update({
      where: { ideaId },
      data: {
        verificationStatus: data.verificationStatus,
        verifiedOwnership: data.verifiedOwnership,
        verifiedCondition: data.verifiedCondition,
        legalRestrictions: data.legalRestrictions,
        feasibilityAssessment: data.feasibilityAssessment,
        verificationNotes: data.verificationNotes,
        verifiedByUserId: officialUser.id,
        verifiedAt: new Date(),
      },
    });

    // Append to idea timeline
    await prisma.ideaStatusHistory.create({
      data: {
        ideaId,
        status: detail.idea.status,
        title: `Public Asset Verification: ${data.verificationStatus.replace(/_/g, ' ').toUpperCase()}`,
        description: `Verified by Official ${officialUser.name}. Ownership: "${data.verifiedOwnership || 'Pending'}". Assessment: "${data.feasibilityAssessment || data.verificationNotes || 'Verified'}"`,
        actorRole: officialUser.roleLabel || 'Municipal Asset Officer',
        actorName: officialUser.name,
        actorUserId: officialUser.id,
        reviewNotes: data.verificationNotes,
      },
    });

    return updated;
  }

  /**
   * Connect Ideas with Existing Complaints System (Part 13)
   * Links an urgent problem/complaint to an idea
   */
  static async linkProblem(ideaId: string, problemId: string, actorUser: any) {
    const [idea, problem] = await Promise.all([
      prisma.idea.findUnique({ where: { id: ideaId } }),
      prisma.problem.findUnique({ where: { id: problemId } }),
    ]);

    if (!idea || !problem) throw new Error('Idea or Complaint not found');

    const updated = await prisma.idea.update({
      where: { id: ideaId },
      data: { linkedProblemId: problemId },
    });

    await prisma.ideaStatusHistory.create({
      data: {
        ideaId,
        status: idea.status,
        title: 'Linked to Urgent Grievance Ticket',
        description: `Linked to active Complaint #${problem.ticketNumber} ("${problem.title}") by ${actorUser.name}.`,
        actorRole: actorUser.roleLabel || actorUser.role,
        actorName: actorUser.name,
        actorUserId: actorUser.id,
      },
    });

    return updated;
  }

  /**
   * Ideas Analytics & Metrics for Dashboard (Part 12)
   */
  static async getIdeaMetrics(cityId?: string) {
    const where: any = {};
    if (cityId && cityId !== 'all') {
      where.cityId = cityId.toLowerCase();
    }

    const ideas = await prisma.idea.findMany({
      where,
      include: { resourceDetails: true },
    });

    const totalIdeas = ideas.length;
    const underReview = ideas.filter((i) => i.status === 'under_review' || i.status === 'feasibility_check').length;
    const approved = ideas.filter((i) => i.status === 'approved' || i.status === 'in_progress').length;
    const implemented = ideas.filter((i) => i.status === 'implemented').length;
    const rejected = ideas.filter((i) => i.status === 'rejected').length;
    const resourceReuseProposals = ideas.filter((i) => i.ideaType === 'resource_reuse' || !!i.resourceDetails).length;

    // Categories breakdown
    const categoryMap: Record<string, number> = {};
    for (const i of ideas) {
      categoryMap[i.category] = (categoryMap[i.category] || 0) + 1;
    }

    const categories = Object.entries(categoryMap).map(([cat, count]) => ({
      category: cat,
      count,
      percentage: totalIdeas > 0 ? parseFloat(((count / totalIdeas) * 100).toFixed(1)) : 0,
    }));

    return {
      totalIdeas,
      underReview,
      approved,
      implemented,
      rejected,
      resourceReuseProposals,
      categories,
    };
  }
}
