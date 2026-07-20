import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller';

const router = Router();

router.get('/admin/stats', DashboardController.getAdminStats);
router.get('/stats/graficos', DashboardController.getChartStats);

export default router;

