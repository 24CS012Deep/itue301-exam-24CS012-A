import mongoose from 'mongoose';

const classBookingSchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Member',
      required: [true, 'Member ID is required']
    },
    trainerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trainer',
      required: [true, 'Trainer ID is required']
    },
    className: {
      type: String,
      required: [true, 'Class name is required'],
      trim: true,
      minlength: [2, 'Class name must be at least 2 characters long']
    },
    date: {
      type: String,
      required: [true, 'Booking date is required'],
      trim: true
    },
    timeSlot: {
      type: String,
      required: [true, 'Time slot is required'],
      trim: true
    },
    status: {
      type: String,
      enum: {
        values: ['booked', 'attended', 'cancelled'],
        message: 'Status must be either booked, attended, or cancelled'
      },
      default: 'booked'
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Prevent exact duplicate active bookings for the same trainer, date, and timeslot by same member
classBookingSchema.index({ trainerId: 1, date: 1, timeSlot: 1, status: 1 });

const ClassBooking = mongoose.model('ClassBooking', classBookingSchema);

export default ClassBooking;
