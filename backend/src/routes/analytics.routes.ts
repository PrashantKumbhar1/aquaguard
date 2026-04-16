import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/overview', AnalyticsController.getOverview);
router.get('/user', AnalyticsController.getUserStats);
router.get('/leaderboard', AnalyticsController.getLeaderboard);
router.get('/clusters', AnalyticsController.getClusterStats);

export default router;
