import { Router } from 'express';
import { AnalyticsController } from '../controllers/analyticsController';

const router = Router();

router.get('/', AnalyticsController.getCityMetrics);
router.get('/:cityId', AnalyticsController.getCityMetrics);

export default router;
