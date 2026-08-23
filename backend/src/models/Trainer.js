import mongoose from 'mongoose';

const trainerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Trainer name is required'],
      trim: true,
      minlength: [2, 'Trainer name must be at least 2 characters long'],
      maxlength: [60, 'Trainer name cannot exceed 60 characters']
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true,
      minlength: [2, 'Specialization must be at least 2 characters long']
    },
    available: {
      type: Boolean,
      default: true
    },
    bio: {
      type: String,
      trim: true,
      default: 'Certified fitness professional passionate about strength, conditioning, and wellness.'
    },
    avatar: {
      type: String,
      default: ''
    },
    rating: {
      type: Number,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
      default: 4.9
    },
    experienceYears: {
      type: Number,
      min: [0, 'Experience years cannot be negative'],
      default: 5
    },
    certifications: {
      type: [String],
      default: ['NASM-CPT', 'CPR/AED']
    }
  },
  {
    timestamps: true
  }
);

const Trainer = mongoose.model('Trainer', trainerSchema);

export default Trainer;
