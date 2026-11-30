import { Router } from 'express';
import { NotificationController } from '../controllers/notificationController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, NotificationController.getNotifications);
router.get('/unread-count', authenticateToken, NotificationController.getUnreadCount);
router.patch('/:id/read', authenticateToken, NotificationController.markAsRead);
router.post('/mark-all-read', authenticateToken, NotificationController.markAllAsRead);
router.get('/preferences', authenticateToken, NotificationController.getPreferences);
router.put('/preferences', authenticateToken, NotificationController.updatePreferences);

export default router;
