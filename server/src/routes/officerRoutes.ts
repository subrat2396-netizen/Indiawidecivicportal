import { Router } from 'express';
import { OfficerController } from '../controllers/officerController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// Municipal Officer & Admin Triage/Dispatch Endpoints
router.get('/triage', authenticateToken, requireRole('officer', 'admin'), OfficerController.getTriageQueue);
router.get('/reviews', authenticateToken, requireRole('officer', 'admin'), OfficerController.getManualReviewQueue);
router.post('/reviews/:id/decision', authenticateToken, requireRole('officer', 'admin'), OfficerController.reviewResolutionProof);
router.post('/problems/:id/dispatch', authenticateToken, requireRole('officer', 'admin'), OfficerController.verifyAndDispatch);
router.post('/problems/:id/reject', authenticateToken, requireRole('officer', 'admin'), OfficerController.rejectProblem);
router.get('/workers', authenticateToken, requireRole('officer', 'admin'), OfficerController.getAvailableWorkers);

export default router;
