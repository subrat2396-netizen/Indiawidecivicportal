import { Router } from 'express';
import { IdeaController, createIdeaSchema } from '../controllers/ideaController';
import { authenticateToken, optionalAuth, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validation';

const router = Router();

// Public / Exploration Endpoints
router.get('/', optionalAuth, IdeaController.getIdeas);
router.post('/check-similar', optionalAuth, IdeaController.checkSimilar);
router.get('/metrics', IdeaController.getMetrics);
router.post('/', authenticateToken, validateBody(createIdeaSchema), IdeaController.createIdea);

// Specific Idea Operations
router.get('/:id', optionalAuth, IdeaController.getIdeaById);
router.post('/:id/upvote', authenticateToken, IdeaController.toggleUpvote);
router.post('/:id/save', authenticateToken, IdeaController.toggleSave);

// Comments & Discussion
router.post('/:id/comments', authenticateToken, IdeaController.addComment);
router.delete('/:id/comments/:commentId', authenticateToken, IdeaController.deleteComment);
router.post('/:id/comments/:commentId/report', authenticateToken, IdeaController.reportComment);

// Official Review & Workflow Permissions
router.patch(
  '/:id/status',
  authenticateToken,
  requireRole('officer', 'admin', 'supervisor', 'super_admin'),
  IdeaController.updateStatus
);

router.patch(
  '/:id/resource-verification',
  authenticateToken,
  requireRole('officer', 'admin', 'super_admin'),
  IdeaController.verifyResource
);

router.post(
  '/:id/link-problem',
  authenticateToken,
  requireRole('officer', 'admin', 'supervisor', 'super_admin'),
  IdeaController.linkProblem
);

export default router;
