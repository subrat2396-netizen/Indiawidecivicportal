import { Request, Response } from 'express';
import { z } from 'zod';
import { IdeaService } from '../services/ideaService';
import { sendSuccess, sendError } from '../utils/response';

export const createIdeaSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string(),
  ideaType: z.enum(['improvement', 'resource_reuse', 'facility_upgrade']).optional().default('improvement'),
  cityId: z.string(),
  state: z.string().optional(),
  district: z.string().optional(),
  locality: z.string(),
  address: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  problemAddressed: z.string().optional(),
  proposedSolution: z.string().optional(),
  expectedBenefits: z.string().optional(),
  estimatedPeopleBenefited: z.number().optional().default(50),
  isAuthorAnonymous: z.boolean().optional().default(false),
  mediaUrls: z.array(z.string()).optional().default([]),
  resourceDetails: z
    .object({
      resourceName: z.string().min(3, 'Resource name is required'),
      resourceType: z.string(),
      currentCondition: z.string(),
      appearsUnused: z.boolean().optional().default(true),
      currentApparentUse: z.string().optional(),
      proposedAlternativeUse: z.string().min(5, 'Proposed alternative use is required'),
      expectedCommunityBenefit: z.string().min(5, 'Expected community benefit is required'),
    })
    .optional(),
});

export class IdeaController {
  static async createIdea(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required to submit community ideas', 401);

    try {
      const data = req.body;
      const idea = await IdeaService.createIdea(data, req.user);
      return sendSuccess(res, idea, `Idea registered successfully under #${idea.ideaNumber}`, 201);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to submit idea', 400);
    }
  }

  static async checkSimilar(req: Request, res: Response) {
    try {
      const { title, description, category, cityId, locality } = req.body;
      if (!title || !category || !cityId) {
        return sendError(res, 'title, category, and cityId are required', 400);
      }

      const matches = await IdeaService.checkSimilarIdeas({
        title,
        description: description || '',
        category,
        cityId,
        locality,
      });

      return sendSuccess(res, matches);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to check similar ideas', 500);
    }
  }

  static async getIdeas(req: Request, res: Response) {
    try {
      const {
        cityId,
        district,
        locality,
        category,
        ideaType,
        status,
        searchQuery,
        sortBy,
        onlyMyIdeas,
      } = req.query as any;

      const ideas = await IdeaService.getIdeas({
        cityId,
        district,
        locality,
        category,
        ideaType,
        status,
        searchQuery,
        sortBy,
        onlyMyIdeas: onlyMyIdeas === 'true',
        userId: req.user?.id,
      });

      return sendSuccess(res, ideas);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to fetch ideas', 500);
    }
  }

  static async getIdeaById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const idea = await IdeaService.getIdeaById(id, req.user?.id);

      if (!idea) return sendError(res, 'Idea not found', 404);
      return sendSuccess(res, idea);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to fetch idea details', 500);
    }
  }

  static async toggleUpvote(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required to upvote ideas', 401);

    try {
      const { id } = req.params;
      const result = await IdeaService.toggleUpvote(id, req.user.id);
      return sendSuccess(res, result, result.hasUpvoted ? 'Upvote registered' : 'Upvote removed');
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to toggle upvote', 400);
    }
  }

  static async toggleSave(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required to bookmark ideas', 401);

    try {
      const { id } = req.params;
      const result = await IdeaService.toggleSave(id, req.user.id);
      return sendSuccess(res, result, result.hasSaved ? 'Idea bookmarked' : 'Bookmark removed');
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to bookmark idea', 400);
    }
  }

  static async addComment(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required to comment', 401);

    try {
      const { id } = req.params;
      const { comment, commentType, parentId } = req.body;

      if (!comment || typeof comment !== 'string') {
        return sendError(res, 'Comment text is required', 400);
      }

      const newComment = await IdeaService.addComment(id, req.user, {
        comment,
        commentType,
        parentId,
      });

      return sendSuccess(res, newComment, 'Comment added successfully', 201);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to post comment', 400);
    }
  }

  static async deleteComment(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    try {
      const { commentId } = req.params;
      await IdeaService.deleteComment(commentId, req.user);
      return sendSuccess(res, null, 'Comment deleted successfully');
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to delete comment', 403);
    }
  }

  static async reportComment(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    try {
      const { commentId } = req.params;
      const { reason } = req.body;
      const reported = await IdeaService.reportComment(commentId, reason);
      return sendSuccess(res, reported, 'Comment flagged for moderation review');
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to report comment', 400);
    }
  }

  static async updateStatus(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    try {
      const { id } = req.params;
      const {
        status,
        reviewNotes,
        rejectionReason,
        departmentId,
        estimatedCost,
        targetCompletionDate,
        implementationNotes,
        beforeImages,
        afterImages,
      } = req.body;

      const updated = await IdeaService.updateIdeaStatus(id, req.user, {
        status,
        reviewNotes,
        rejectionReason,
        departmentId,
        estimatedCost,
        targetCompletionDate,
        implementationNotes,
        beforeImages,
        afterImages,
      });

      return sendSuccess(res, updated, `Idea status updated to ${status}`);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to update idea status', 400);
    }
  }

  static async verifyResource(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    try {
      const { id } = req.params;
      const {
        verificationStatus,
        verifiedOwnership,
        verifiedCondition,
        legalRestrictions,
        feasibilityAssessment,
        verificationNotes,
      } = req.body;

      const verified = await IdeaService.verifyResourceDetail(id, req.user, {
        verificationStatus,
        verifiedOwnership,
        verifiedCondition,
        legalRestrictions,
        feasibilityAssessment,
        verificationNotes,
      });

      return sendSuccess(res, verified, 'Resource verification record updated');
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to update resource verification', 400);
    }
  }

  static async linkProblem(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    try {
      const { id } = req.params;
      const { problemId } = req.body;

      if (!problemId) return sendError(res, 'problemId is required', 400);

      const updated = await IdeaService.linkProblem(id, problemId, req.user);
      return sendSuccess(res, updated, 'Idea linked to complaint successfully');
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to link idea to complaint', 400);
    }
  }

  static async getMetrics(req: Request, res: Response) {
    try {
      const { cityId } = req.query as any;
      const metrics = await IdeaService.getIdeaMetrics(cityId);
      return sendSuccess(res, metrics);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to fetch idea metrics', 500);
    }
  }
}
