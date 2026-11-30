import { Router } from 'express';
import { ProblemController, createProblemSchema } from '../controllers/problemController';
import { DuplicateController } from '../controllers/duplicateController';
import { authenticateToken, optionalAuth, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validation';

const router = Router();

// Public / Citizen Problem Endpoints
router.get('/', optionalAuth, ProblemController.getProblems);
router.post('/check-duplicates', DuplicateController.checkDuplicates);
router.post('/', authenticateToken, validateBody(createProblemSchema), ProblemController.createProblem);
router.get('/:id', optionalAuth, ProblemController.getProblemById);
router.post('/:id/upvote', authenticateToken, ProblemController.toggleUpvote);
router.post('/:id/reopen', authenticateToken, ProblemController.requestReopening);
router.post('/:id/dispute', authenticateToken, ProblemController.disputeResolution);
router.post('/:id/rating', authenticateToken, ProblemController.submitRating);

// Administrative Problem Merge
router.post('/merge', authenticateToken, requireRole('officer', 'admin'), DuplicateController.mergeReports);

export default router;
