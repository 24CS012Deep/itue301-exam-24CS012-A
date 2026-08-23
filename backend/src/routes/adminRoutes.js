import express from 'express';
import { getAdminStats } from '../controllers/adminController.js';
import { authGuard, requireRole } from '../middleware/authGuard.js';

const router = express.Router();

// Protected admin routes
router.use(authGuard);
router.get('/stats', requireRole('admin', 'trainer'), getAdminStats);

export default router;
