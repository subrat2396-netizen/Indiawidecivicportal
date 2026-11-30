import { Router } from 'express';
import { EscalationController } from '../controllers/escalationController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// Overdue & escalated complaints
router.get('/overdue', authenticateToken, EscalationController.getOverdueComplaints);

// Supervisor & Officer Dashboard data
router.get('/supervisor-dashboard', authenticateToken, EscalationController.getSupervisorDashboard);

// Periodic scan trigger (can be called by internal cron or admin)
router.post('/process-overdue', authenticateToken, EscalationController.triggerOverdueCheck);

// Emergency life-safety immediate escalation
router.post('/emergency', authenticateToken, EscalationController.emergencyEscalate);

// SLA pause / resume
router.post('/pause', authenticateToken, requireRole('super_admin', 'dept_admin', 'officer', 'worker'), EscalationController.pauseSla);
router.post('/resume', authenticateToken, requireRole('super_admin', 'dept_admin', 'officer', 'worker'), EscalationController.resumeSla);

// Reassign / Manual assign
router.post('/assign', authenticateToken, requireRole('super_admin', 'dept_admin', 'officer'), EscalationController.assignTicket);

// Extensions
router.get('/extensions', authenticateToken, EscalationController.listExtensions);
router.post('/extensions/request', authenticateToken, EscalationController.requestExtension);
router.post('/extensions/:id/review', authenticateToken, requireRole('super_admin', 'dept_admin', 'officer', 'worker'), EscalationController.reviewExtension);

export default router;
