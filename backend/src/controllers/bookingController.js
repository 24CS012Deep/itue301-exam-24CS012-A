import mongoose from 'mongoose';
import ClassBooking from '../models/ClassBooking.js';
import Trainer from '../models/Trainer.js';
import { getMemoryTrainers } from './trainerController.js';
import { getMemoryMembers } from './authController.js';

const today = new Date().toISOString().split('T')[0];
const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

let memoryBookings = [
  {
    _id: '67b812345678901234568001',
    memberId: {
      _id: '67b812345678901234567801',
      name: 'Alex Rivera',
      email: 'alex@fitzone.com',
      membershipType: 'premium'
    },
    trainerId: {
      _id: '67b812345678901234567901',
      name: 'Marcus Vance',
      specialization: 'HIIT & Functional Conditioning',
      available: true,
      rating: 4.95,
      avatar: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=400&auto=format&fit=crop&q=80'
    },
    className: 'Metabolic Inferno HIIT',
    date: tomorrow,
    timeSlot: '07:00 AM - 08:00 AM',
    status: 'booked',
    notes: 'Pre-workout stretch preferred',
    createdAt: new Date().toISOString()
  },
  {
    _id: '67b812345678901234568002',
    memberId: {
      _id: '67b812345678901234567801',
      name: 'Alex Rivera',
      email: 'alex@fitzone.com',
      membershipType: 'premium'
    },
    trainerId: {
      _id: '67b812345678901234567902',
      name: 'Elena Rostova',
      specialization: 'Power Yoga & Vinyasa Flow',
      available: true,
      rating: 4.98,
      avatar: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&auto=format&fit=crop&q=80'
    },
    className: 'Sunrise Vinyasa Flow',
    date: tomorrow,
    timeSlot: '06:30 AM - 07:30 AM',
    status: 'booked',
    notes: 'Focus on hamstring flexibility',
    createdAt: new Date().toISOString()
  }
];

export const getMemoryBookings = () => memoryBookings;

/**
 * @route   POST /api/v1/bookings
 * @desc    Create a new class booking (protected)
 * @access  Protected
 */
export const createBooking = async (req, res, next) => {
  try {
    const { trainerId, className, date, timeSlot, notes } = req.body;
    const memberId = req.member._id;

    // Validation checks
    const errors = [];
    if (!className) errors.push('Class name is required');
    if (!date) errors.push('Booking date is required');
    if (!timeSlot) errors.push('Time slot is required');
    if (!trainerId) errors.push('Trainer ID is required');

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Schema Validation Failed',
        errors
      });
    }

    if (mongoose.connection.readyState === 1) {
      const trainer = await Trainer.findById(trainerId);
      if (!trainer) {
        return res.status(404).json({ success: false, message: `Trainer not found` });
      }
      if (!trainer.available) {
        return res.status(400).json({
          success: false,
          message: `Trainer ${trainer.name} is currently fully booked.`
        });
      }

      const booking = await ClassBooking.create({
        memberId,
        trainerId,
        className,
        date,
        timeSlot,
        notes,
        status: 'booked'
      });

      const populatedBooking = await ClassBooking.findById(booking._id)
        .populate('memberId', 'name email membershipType')
        .populate('trainerId', 'name specialization available rating avatar');

      return res.status(201).json({
        success: true,
        message: 'Class booked successfully!',
        booking: populatedBooking
      });
    }

    // In-memory create
    const memTrainer = getMemoryTrainers().find(t => t._id.toString() === trainerId.toString());
    if (!memTrainer) {
      return res.status(404).json({ success: false, message: 'Trainer not found' });
    }
    if (!memTrainer.available) {
      return res.status(400).json({
        success: false,
        message: `Trainer ${memTrainer.name} is currently fully booked.`
      });
    }

    const newBooking = {
      _id: new mongoose.Types.ObjectId().toString(),
      memberId: {
        _id: req.member._id,
        name: req.member.name,
        email: req.member.email,
        membershipType: req.member.membershipType
      },
      trainerId: memTrainer,
      className,
      date,
      timeSlot,
      status: 'booked',
      notes: notes || '',
      createdAt: new Date().toISOString()
    };

    memoryBookings.unshift(newBooking);

    res.status(201).json({
      success: true,
      message: 'Class booked successfully!',
      booking: newBooking
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/bookings/my
 * @desc    Return the logged-in member's bookings (protected)
 *          Uses .populate('memberId', 'name email') and .populate('trainerId', 'name specialization')
 * @access  Protected
 */
export const getMyBookings = async (req, res, next) => {
  try {
    const memberId = req.member._id;

    if (mongoose.connection.readyState === 1) {
      const bookings = await ClassBooking.find({ memberId })
        .populate('memberId', 'name email')
        .populate('trainerId', 'name specialization available rating avatar')
        .sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        count: bookings.length,
        bookings
      });
    }

    // In-memory fallback
    const myBookings = memoryBookings.filter(
      b => b.memberId?._id?.toString() === memberId.toString()
    );

    res.status(200).json({
      success: true,
      count: myBookings.length,
      bookings: myBookings
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/v1/bookings/:id/status
 * @desc    Update booking status (protected)
 * @access  Protected
 */
export const updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['booked', 'attended', 'cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Schema Validation Failed',
        errors: ['Status must be either booked, attended, or cancelled']
      });
    }

    if (mongoose.connection.readyState === 1) {
      const booking = await ClassBooking.findById(id);
      if (!booking) {
        return res.status(404).json({ success: false, message: 'Booking not found' });
      }

      booking.status = status;
      await booking.save();

      const updatedBooking = await ClassBooking.findById(id)
        .populate('memberId', 'name email')
        .populate('trainerId', 'name specialization available rating avatar');

      return res.status(200).json({
        success: true,
        message: `Booking status updated to '${status}' successfully.`,
        booking: updatedBooking
      });
    }

    const booking = memoryBookings.find(b => b._id.toString() === id.toString());
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    booking.status = status;
    res.status(200).json({
      success: true,
      message: `Booking status updated to '${status}' successfully.`,
      booking
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/bookings/all
 * @desc    Return all gym bookings (admin/trainer view)
 * @access  Protected
 */
export const getAllBookings = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const bookings = await ClassBooking.find()
        .populate('memberId', 'name email membershipType phone')
        .populate('trainerId', 'name specialization available rating avatar')
        .sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        count: bookings.length,
        bookings
      });
    }

    res.status(200).json({
      success: true,
      count: memoryBookings.length,
      bookings: memoryBookings
    });
  } catch (error) {
    next(error);
  }
};
