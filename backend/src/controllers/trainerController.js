import mongoose from 'mongoose';
import Trainer from '../models/Trainer.js';

// Seeded trainers mirror for fallback
let memoryTrainers = [
  {
    _id: '67b812345678901234567901',
    name: 'Marcus Vance',
    specialization: 'HIIT & Functional Conditioning',
    available: true,
    bio: 'Former collegiate decathlete specializing in explosive power, metabolic conditioning, and fat loss circuits.',
    avatar: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=400&auto=format&fit=crop&q=80',
    rating: 4.95,
    experienceYears: 8,
    certifications: ['CSCS', 'NASM-PES', 'CPR/AED']
  },
  {
    _id: '67b812345678901234567902',
    name: 'Elena Rostova',
    specialization: 'Power Yoga & Vinyasa Flow',
    available: true,
    bio: 'Yoga Alliance 500-RYT master instructor focusing on mobility, breathwork, postural alignment, and core stability.',
    avatar: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&auto=format&fit=crop&q=80',
    rating: 4.98,
    experienceYears: 6,
    certifications: ['ERYT-500', 'FMS Level 2']
  },
  {
    _id: '67b812345678901234567903',
    name: 'Damon Thorne',
    specialization: 'CrossFit & Olympic Weightlifting',
    available: false, // Fully Booked demonstration
    bio: 'USA Weightlifting Level 2 coach guiding athletes through clean & jerk, snatch technique, and maximum power generation.',
    avatar: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&auto=format&fit=crop&q=80',
    rating: 4.90,
    experienceYears: 10,
    certifications: ['USAW-L2', 'CrossFit L3']
  },
  {
    _id: '67b812345678901234567904',
    name: 'Maya Lin',
    specialization: 'Reformer Pilates & Core Rehab',
    available: true,
    bio: 'Balanced Body certified Pilates instructor dedicated to spine decompression, deep core activation, and athletic agility.',
    avatar: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?w=400&auto=format&fit=crop&q=80',
    rating: 4.92,
    experienceYears: 5,
    certifications: ['PMA-CPT', 'TRX Master']
  },
  {
    _id: '67b812345678901234567905',
    name: 'Liam Gallagher',
    specialization: 'Boxing & Kickboxing Fight Prep',
    available: true,
    bio: 'Professional boxing coach delivering high-tempo mitt work, footwork drills, and defensive endurance sessions.',
    avatar: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&auto=format&fit=crop&q=80',
    rating: 4.88,
    experienceYears: 7,
    certifications: ['USA Boxing Coach', 'ISSA-CPT']
  },
  {
    _id: '67b812345678901234567906',
    name: 'Chloe Bennett',
    specialization: 'Hypertrophy & Strength Training',
    available: false, // Fully Booked demonstration
    bio: 'Bodybuilding specialist and sports nutritionist helping athletes build lean muscle mass with progressive overload.',
    avatar: 'https://images.unsplash.com/photo-1548690312-e3b507d8c110?w=400&auto=format&fit=crop&q=80',
    rating: 4.97,
    experienceYears: 9,
    certifications: ['ACSM-EP', 'Precision Nutrition L1']
  }
];

export const getMemoryTrainers = () => memoryTrainers;

/**
 * @route   GET /api/v1/trainers
 * @desc    Return all trainers (public)
 * @access  Public
 */
export const getAllTrainers = async (req, res, next) => {
  try {
    const { specialization, available } = req.query;

    if (mongoose.connection.readyState === 1) {
      const filter = {};
      if (specialization) {
        filter.specialization = { $regex: specialization, $options: 'i' };
      }
      if (available !== undefined) {
        filter.available = available === 'true';
      }
      const trainers = await Trainer.find(filter).sort({ name: 1 });
      return res.status(200).json({
        success: true,
        count: trainers.length,
        trainers
      });
    }

    // In-memory fallback
    let filtered = [...memoryTrainers];
    if (specialization) {
      filtered = filtered.filter(t => t.specialization.toLowerCase().includes(specialization.toLowerCase()));
    }
    if (available !== undefined) {
      filtered = filtered.filter(t => t.available === (available === 'true'));
    }

    res.status(200).json({
      success: true,
      count: filtered.length,
      trainers: filtered
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/trainers/:id
 * @desc    Get single trainer by ID
 * @access  Public
 */
export const getTrainerById = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const trainer = await Trainer.findById(req.params.id);
      if (!trainer) {
        return res.status(404).json({ success: false, message: 'Trainer not found' });
      }
      return res.status(200).json({ success: true, trainer });
    }

    const trainer = memoryTrainers.find(t => t._id === req.params.id);
    if (!trainer) {
      return res.status(404).json({ success: false, message: 'Trainer not found' });
    }

    res.status(200).json({ success: true, trainer });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/v1/trainers
 * @desc    Create a new trainer (admin/staff)
 * @access  Protected
 */
export const createTrainer = async (req, res, next) => {
  try {
    const { name, specialization, available, bio, avatar, rating, experienceYears, certifications } = req.body;

    if (mongoose.connection.readyState === 1) {
      const trainer = await Trainer.create({
        name,
        specialization,
        available: available !== undefined ? available : true,
        bio,
        avatar,
        rating,
        experienceYears,
        certifications
      });
      return res.status(201).json({ success: true, message: 'Trainer created successfully', trainer });
    }

    const newTrainer = {
      _id: new mongoose.Types.ObjectId().toString(),
      name,
      specialization,
      available: available !== undefined ? available : true,
      bio: bio || '',
      avatar: avatar || '',
      rating: rating || 4.9,
      experienceYears: experienceYears || 5,
      certifications: certifications || ['NASM-CPT']
    };
    memoryTrainers.push(newTrainer);

    res.status(201).json({ success: true, message: 'Trainer created successfully', trainer: newTrainer });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/v1/trainers/:id/availability
 * @desc    Toggle trainer availability
 * @access  Protected
 */
export const toggleTrainerAvailability = async (req, res, next) => {
  try {
    const { available } = req.body;

    if (mongoose.connection.readyState === 1) {
      const trainer = await Trainer.findById(req.params.id);
      if (!trainer) {
        return res.status(404).json({ success: false, message: 'Trainer not found' });
      }
      trainer.available = available !== undefined ? available : !trainer.available;
      await trainer.save();
      return res.status(200).json({
        success: true,
        message: `Trainer availability updated to ${trainer.available ? 'Available' : 'Fully Booked'}`,
        trainer
      });
    }

    const trainer = memoryTrainers.find(t => t._id === req.params.id);
    if (!trainer) {
      return res.status(404).json({ success: false, message: 'Trainer not found' });
    }

    trainer.available = available !== undefined ? available : !trainer.available;
    res.status(200).json({
      success: true,
      message: `Trainer availability updated to ${trainer.available ? 'Available' : 'Fully Booked'}`,
      trainer
    });
  } catch (error) {
    next(error);
  }
};
