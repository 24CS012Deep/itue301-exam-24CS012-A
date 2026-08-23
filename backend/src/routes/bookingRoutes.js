import express from 'express';
import {
  createBooking,
  getMyBookings,
  updateBookingStatus,
  getAllBookings
} from '../controllers/bookingController.js';
import { authGuard } from '../middleware/authGuard.js';

const router = express.Router();

// All booking routes require authGuard
router.use(authGuard);

router.post('/', createBooking);
router.get('/my', getMyBookings);
router.patch('/:id/status', updateBookingStatus);
router.get('/all', getAllBookings);

export default router;
