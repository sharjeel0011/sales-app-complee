// src/middleware/auth.middleware.ts

import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.model';
import SuperAdmin from '../models/SuperAdmin.model.ts';

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: any;
      companyId?: string;
    }
  }
}

interface JWTPayload {
  id: string;
  role: string;
  companyId?: string;
  email: string;
}

/**
 * 🔐 AUTHENTICATE - Verify JWT Token
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const token = authHeader.split(' ')[1];

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'your-secret-key'
    ) as JWTPayload;

    // Find user based on role
    let user;
    
    if (decoded.role === 'super_admin') {
      user = await SuperAdmin.findById(decoded.id).select('-password');
      
      if (!user || !user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Super Admin account is inactive or not found'
        });
      }
    } else {
      user = await User.findById(decoded.id)
        .select('-password')
        .populate('assignedDistributorIds', 'name city')
        .populate('assignedRouteIds', 'routeName');
      
      if (!user || user.status !== 'active') {
        return res.status(401).json({
          success: false,
          message: 'User account is inactive or not found'
        });
      }

      // Set companyId for non-super-admin users
      req.companyId = user.companyId?.toString();
    }

    // Attach user to request
    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      companyId: user.companyId?.toString() || null,
      permissions: user.role === 'super_admin' ? {} : user.permissions,
      assignedCity: user.role === 'super_admin' ? null : user.city,
      assignedDistributorIds: user.role === 'super_admin' ? [] : user.assignedDistributorIds,
      assignedRouteIds: user.role === 'super_admin' ? [] : user.assignedRouteIds
    };

    next();
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }

    console.error('Authentication error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

/**
 * 🔐 OPTIONAL AUTH - For routes that work with/without auth
 */
export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(); // Continue without auth
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'your-secret-key'
    ) as JWTPayload;

    const user = await User.findById(decoded.id).select('-password');
    
    if (user && user.status === 'active') {
      req.user = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        companyId: user.companyId?.toString(),
        permissions: user.permissions
      };
      req.companyId = user.companyId?.toString();
    }

    next();
  } catch (error) {
    next(); // Continue without auth on error
  }
};