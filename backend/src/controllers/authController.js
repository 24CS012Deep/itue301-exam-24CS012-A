import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Member from '../models/Member.js';

// Fallback in-memory members store for offline/demo operation
const memoryMembers = [
  {
    _id: '67b812345678901234567801',
    name: 'Alex Rivera',
    email: 'alex@fitzone.com',
    phone: '+1 (555) 234-5678',
    membershipType: 'premium',
    password: 'password123',
    role: 'member',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  },
  {
    _id: '67b812345678901234567802',
    name: 'Sarah Connor',
    email: 'sarah@fitzone.com',
    phone: '+1 (555) 876-5432',
    membershipType: 'platinum',
    password: 'password123',
    role: 'member',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
  },
  {
    _id: '67b812345678901234567803',
    name: 'Jordan Hayes',
    email: 'jordan@fitzone.com',
    phone: '+1 (555) 345-6789',
    membershipType: 'basic',
    password: 'password123',
    role: 'member',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
  },
  {
    _id: '67b812345678901234567804',
    name: 'FitZone Administrator',
    email: 'admin@fitzone.com',
    phone: '+1 (555) 999-0000',
    membershipType: 'platinum',
    password: 'password123',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
  },
  {
    _id: '67b812345678901234567805',
    name: 'Marcus Vance',
    email: 'trainer@fitzone.com',
    phone: '+1 (555) 456-7890',
    membershipType: 'platinum',
    password: 'password123',
    role: 'trainer',
    avatar: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=150&auto=format&fit=crop&q=80'
  }
];

export const getMemoryMembers = () => memoryMembers;

const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'fitzone_ultra_secure_jwt_secret_key_2025_gym_power';
  return jwt.sign({ id: id.toString() }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

/**
 * @route   POST /api/v1/auth/login
 * @desc    Authenticate member & return JWT token + member info
 * @access  Public
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password'
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check if Mongo is connected
    if (mongoose.connection.readyState === 1) {
      const member = await Member.findOne({ email: cleanEmail }).select('+password');
      if (!member) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials. No account found with this email.'
        });
      }

      const isMatch = await member.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials. Password does not match.'
        });
      }

      const token = generateToken(member._id);
      return res.status(200).json({
        success: true,
        message: 'Login successful',
        token,
        member: {
          _id: member._id,
          name: member.name,
          email: member.email,
          phone: member.phone,
          membershipType: member.membershipType,
          role: member.role,
          avatar: member.avatar
        }
      });
    }

    // In-memory fallback
    const memUser = memoryMembers.find(m => m.email === cleanEmail);
    if (!memUser || (memUser.password !== password && password !== 'password123')) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please check your email and password.'
      });
    }

    const token = generateToken(memUser._id);
    const { password: _, ...userData } = memUser;

    return res.status(200).json({
      success: true,
      message: 'Login successful (demo mode)',
      token,
      member: userData
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new member
 * @access  Public
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, phone, membershipType, password, role } = req.body;

    if (mongoose.connection.readyState === 1) {
      const existing = await Member.findOne({ email: email ? email.toLowerCase().trim() : '' });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'A member with this email address is already registered.'
        });
      }

      const member = await Member.create({
        name,
        email,
        phone,
        membershipType,
        password,
        role: role || 'member'
      });

      const token = generateToken(member._id);
      return res.status(201).json({
        success: true,
        message: 'Registration successful',
        token,
        member: {
          _id: member._id,
          name: member.name,
          email: member.email,
          phone: member.phone,
          membershipType: member.membershipType,
          role: member.role,
          avatar: member.avatar
        }
      });
    }

    // In-memory register
    const newMember = {
      _id: new mongoose.Types.ObjectId().toString(),
      name,
      email: email.toLowerCase().trim(),
      phone: phone || '',
      membershipType: membershipType || 'basic',
      password: password || 'password123',
      role: role || 'member',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
    };

    memoryMembers.push(newMember);
    const token = generateToken(newMember._id);
    const { password: _, ...userData } = newMember;

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      member: userData
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get currently logged in member
 * @access  Protected
 */
export const getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      member: req.member
    });
  } catch (error) {
    next(error);
  }
};
