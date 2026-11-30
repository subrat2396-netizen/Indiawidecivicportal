import { Router } from 'express';
import { ProblemController, createProblemSchema } from '../controllers/problemController';
import { DuplicateController } from '../controllers/duplicateController';
import { AssignmentService } from '../services/assignmentService';
import { authenticateToken, optionalAuth, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validation';

const router = Router();

// Public / Citizen Problem Endpoints
router.get('/', optionalAuth, ProblemController.getProblems);
router.get('/clusters', optionalAuth, DuplicateController.getClusters);
router.post('/check-duplicates', DuplicateController.checkDuplicates);
router.post('/merge', authenticateToken, requireRole('officer', 'admin'), DuplicateController.mergeReports);
router.post('/unmerge', authenticateToken, requireRole('officer', 'admin'), DuplicateController.unmergeReports);
router.post('/', authenticateToken, validateBody(createProblemSchema), ProblemController.createProblem);

// Specific Problem Operations
router.get('/:id', optionalAuth, ProblemController.getProblemById);
router.patch('/:id/severity', authenticateToken, requireRole('officer', 'admin', 'supervisor'), ProblemController.overrideSeverity);
router.get('/:id/recommended-workers', authenticateToken, requireRole('officer', 'admin', 'supervisor'), AssignmentService.getRecommendedWorkersHandler);
router.post('/:id/assign', authenticateToken, requireRole('officer', 'admin', 'supervisor'), AssignmentService.assignManualHandler);
router.post('/:id/upvote', authenticateToken, ProblemController.toggleUpvote);
router.post('/:id/reopen', authenticateToken, ProblemController.requestReopening);
router.post('/:id/dispute', authenticateToken, ProblemController.disputeResolution);
router.post('/:id/rating', authenticateToken, ProblemController.submitRating);

export default router;
