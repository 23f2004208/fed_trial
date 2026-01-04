import express from 'express';
import { getAdminDashboard, getDCADashboard } from '../controllers/dashboardController.js';
import { protect, admin, dca } from '../middleware/auth.js';

const router = express.Router();

router.get('/admin', protect, admin, getAdminDashboard);
router.get('/dca', protect, dca, getDCADashboard);

export default router;
