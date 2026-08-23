import express from 'express';
import {
  getAllTrainers,
  getTrainerById,
  createTrainer,
  toggleTrainerAvailability
} from '../controllers/trainerController.js';
import { authGuard } from '../middleware/authGuard.js';

const router = express.Router();

// Public routes
router.get('/', getAllTrainers);
router.get('/:id', getTrainerById);

// Protected routes (admin/staff)
router.post('/', authGuard, createTrainer);
router.patch('/:id/availability', authGuard, toggleTrainerAvailability);

export default router;
