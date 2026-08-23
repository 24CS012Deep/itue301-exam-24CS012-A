import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Member from '../models/Member.js';
import { getMemoryMembers } from '../controllers/authController.js';

export const authGuard = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No authentication token provided in Authorization header.'
      });
    }

    const secret = process.env.JWT_SECRET || 'fitzone_ultra_secure_jwt_secret_key_2025_gym_power';
    
    let decoded;
    try {
      decoded = jwt.verify(token, secret);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired authentication token. Please log in again.'
      });
    }

    if (mongoose.connection.readyState === 1) {
      const member = await Member.findById(decoded.id).select('-password');
      if (!member) {
        return res.status(401).json({
          success: false,
          message: 'The user belonging to this token no longer exists.'
        });
      }
      req.member = member;
      return next();
    }

    // In-memory fallback
    const memUser = getMemoryMembers().find(m => m._id.toString() === decoded.id.toString());
    if (!memUser) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.'
      });
    }

    const { password: _, ...userData } = memUser;
    req.member = userData;
    next();
  } catch (error) {
    next(error);
  }
};

export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.member || !roles.includes(req.member.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. Role '${req.member ? req.member.role : 'anonymous'}' is not authorized to access this resource.`
      });
    }
    next();
  };
};

export default authGuard;
