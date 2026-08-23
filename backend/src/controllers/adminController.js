import mongoose from 'mongoose';
import Member from '../models/Member.js';
import Trainer from '../models/Trainer.js';
import ClassBooking from '../models/ClassBooking.js';
import { getMemoryMembers } from './authController.js';
import { getMemoryTrainers } from './trainerController.js';
import { getMemoryBookings } from './bookingController.js';

/**
 * @route   GET /api/v1/admin/stats
 * @desc    Get dashboard metrics for AdminPanel
 * @access  Protected (Admin / Trainer)
 */
export const getAdminStats = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const totalMembers = await Member.countDocuments({ role: 'member' });
      const totalTrainers = await Trainer.countDocuments();
      const availableTrainers = await Trainer.countDocuments({ available: true });
      const totalBookings = await ClassBooking.countDocuments();
      const activeBookings = await ClassBooking.countDocuments({ status: 'booked' });
      const attendedBookings = await ClassBooking.countDocuments({ status: 'attended' });
      const cancelledBookings = await ClassBooking.countDocuments({ status: 'cancelled' });

      const recentBookings = await ClassBooking.find()
        .populate('memberId', 'name email membershipType')
        .populate('trainerId', 'name specialization')
        .sort({ createdAt: -1 })
        .limit(8);

      return res.status(200).json({
        success: true,
        stats: {
          totalMembers,
          totalTrainers,
          availableTrainers,
          totalBookings,
          activeBookings,
          attendedBookings,
          cancelledBookings,
          recentBookings
        }
      });
    }

    // In-memory fallback stats
    const memMembers = getMemoryMembers();
    const memTrainers = getMemoryTrainers();
    const memBookings = getMemoryBookings();

    res.status(200).json({
      success: true,
      stats: {
        totalMembers: memMembers.filter(m => m.role === 'member').length,
        totalTrainers: memTrainers.length,
        availableTrainers: memTrainers.filter(t => t.available).length,
        totalBookings: memBookings.length,
        activeBookings: memBookings.filter(b => b.status === 'booked').length,
        attendedBookings: memBookings.filter(b => b.status === 'attended').length,
        cancelledBookings: memBookings.filter(b => b.status === 'cancelled').length,
        recentBookings: memBookings.slice(0, 8)
      }
    });
  } catch (error) {
    next(error);
  }
};
