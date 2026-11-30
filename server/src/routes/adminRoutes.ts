import { Router } from 'express';
import { AdminController } from '../controllers/adminController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// Department & Super Admin Endpoints
router.get('/workload', authenticateToken, requireRole('admin'), AdminController.getWorkloadOverview);
router.get('/accreditations', authenticateToken, requireRole('admin'), AdminController.getPendingAccreditations);
router.post('/accreditations/:userId/approve', authenticateToken, requireRole('admin'), AdminController.approveAccreditation);
router.get('/audit-logs', authenticateToken, requireRole('admin'), AdminController.getAuditLogs);

export default router;
