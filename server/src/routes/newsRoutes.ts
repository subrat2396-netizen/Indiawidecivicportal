import { Router } from 'express';
import { NewsController } from '../controllers/newsController';
import { authenticateToken, optionalAuth } from '../middleware/auth';

const router = Router();

router.get('/', optionalAuth, NewsController.getNews);
router.get('/sources', NewsController.getSources);
router.post('/:id/save', authenticateToken, NewsController.toggleSave);
router.post('/sources/:id/follow', authenticateToken, NewsController.toggleFollow);

export default router;
