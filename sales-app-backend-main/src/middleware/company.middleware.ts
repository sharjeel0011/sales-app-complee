// src/middleware/company.middleware.ts

import type { Request, Response, NextFunction } from 'express';

/**
 * 🏢 COMPANY SCOPE - Ensure user can only access their company data
 */
export const companyScope = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Super Admin can access all companies
    if (user.role === 'super_admin') {
      return next();
    }

    // Other users must have companyId
    if (!user.companyId) {
      return res.status(403).json({
        success: false,
        message: 'Company access denied. No company assigned.'
      });
    }

    // Set companyId in request for use in controllers
    req.companyId = user.companyId;

    next();
  } catch (error) {
    console.error('Company scope error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error in company scope middleware'
    });
  }
};

/**
 * 🏢 VALIDATE COMPANY ACCESS - Check if user can access specific company
 */
export const validateCompanyAccess = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = req.user;
    const { companyId } = req.params;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Super Admin can access any company
    if (user.role === 'super_admin') {
      return next();
    }

    // Other users can only access their own company
    if (user.companyId !== companyId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Cannot access other company data.'
      });
    }

    next();
  } catch (error) {
    console.error('Validate company access error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error in company validation'
    });
  }
};