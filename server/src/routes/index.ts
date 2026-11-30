import { Router } from 'express';
import authRoutes from './authRoutes';
import cityRoutes from './cityRoutes';
import problemRoutes from './problemRoutes';
import workerRoutes from './workerRoutes';
import officerRoutes from './officerRoutes';
import adminRoutes from './adminRoutes';
import newsRoutes from './newsRoutes';
import notificationRoutes from './notificationRoutes';
import analyticsRoutes from './analyticsRoutes';
import mediaRoutes from './mediaRoutes';
import hierarchyRoutes from './hierarchyRoutes';
import escalationRoutes from './escalationRoutes';
import ideaRoutes from './ideaRoutes';
import aiRoutes from './aiRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/cities', cityRoutes);
router.use('/problems', problemRoutes);
router.use('/ideas', ideaRoutes);
router.use('/ai', aiRoutes);
router.use('/worker', workerRoutes);
router.use('/officer', officerRoutes);
router.use('/admin', adminRoutes);
router.use('/news', newsRoutes);
router.use('/notifications', notificationRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/media', mediaRoutes);
router.use('/hierarchy', hierarchyRoutes);
router.use('/escalation', escalationRoutes);

export default router;
