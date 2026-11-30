import { Router } from 'express';
import { WorkerController } from '../controllers/workerController';
import { authenticateToken, requireRole, requireVerifiedWorker } from '../middleware/auth';

const router = Router();

// Field Worker Endpoints (Require worker role & verified status for actions)
router.get('/tasks', authenticateToken, requireRole('worker'), WorkerController.getAssignedTasks);
router.get('/completed', authenticateToken, requireRole('worker'), WorkerController.getCompletedTasks);
router.get('/tasks/:id/challenge', authenticateToken, requireVerifiedWorker, WorkerController.getVerificationChallenge);
router.post('/tasks/:id/before-evidence', authenticateToken, requireVerifiedWorker, WorkerController.submitBeforeEvidence);
router.post('/tasks/:id/accept', authenticateToken, requireVerifiedWorker, WorkerController.acceptTask);
router.post('/tasks/:id/decline', authenticateToken, requireVerifiedWorker, WorkerController.declineTask);
router.post('/tasks/:id/proof', authenticateToken, requireVerifiedWorker, WorkerController.uploadProof);

export default router;
