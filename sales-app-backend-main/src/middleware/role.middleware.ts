// src/middleware/role.middleware.ts

import type { Request, Response, NextFunction } from 'express';
import type { UserRole } from '../models/User.model';

/**
 * 👑 IS SUPER ADMIN
 */
export const isSuperAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  if (req.user.role !== 'super_admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super Admin only.'
    });
  }

  next();
};

/**
 * 🏢 IS COMPANY ADMIN
 */
export const isCompanyAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  if (req.user.role !== 'company_admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Company Admin only.'
    });
  }

  next();
};

/**
 * 🏙️ IS CITY COORDINATOR
 */
export const isCityCoordinator = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  if (req.user.role !== 'city_coordinator') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. City Coordinator only.'
    });
  }

  next();
};

/**
 * 👔 IS MANAGER
 */
export const isManager = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  if (req.user.role !== 'manager') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Manager only.'
    });
  }

  next();
};

/**
 * 📦 IS KPO
 */
export const isKPO = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  if (req.user.role !== 'kpo') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. KPO only.'
    });
  }

  next();
};

/**
 * 🚚 IS BOOKER (TSE)
 */
export const isBooker = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  if (req.user.role !== 'tse') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Booker only.'
    });
  }

  next();
};

/**
 * 📊 IS MANAGER OR ABOVE
 * (Manager, City Coordinator, Company Admin)
 */
export const isManagerOrAbove = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  const allowedRoles: UserRole[] = [
    'company_admin',
    'city_coordinator',
    'manager'
  ];

  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Manager level or above required.'
    });
  }

  next();
};

/**
 * 🏢 IS COMPANY ADMIN OR CITY COORDINATOR
 */
export const isCompanyAdminOrCityCoordinator = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  const allowedRoles: UserRole[] = ['company_admin', 'city_coordinator'];

  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Company Admin or City Coordinator only.'
    });
  }

  next();
};

/**
 * 🎯 HAS ANY OF ROLES
 */
export const hasAnyRole = (allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required roles: ${allowedRoles.join(', ')}`
      });
    }

    next();
  };
};

/**
 * 🎯 HAS EXACT ROLE
 */
export const hasRole = (role: UserRole) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (req.user.role !== role) {
      return res.status(403).json({
        success: false,
        message: `Access denied. ${role} role required.`
      });
    }

    next();
  };
};