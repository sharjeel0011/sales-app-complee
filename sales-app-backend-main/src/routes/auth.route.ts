// src/routes/auth.routes.ts

import { Router } from 'express';
import {
  superAdminLogin,
  companyAdminLogin,
  userLogin,
  registerCompany,
  logout,
  refreshToken
} from '../controllers/auth.controller.ts';

const router = Router();

/**
 * PUBLIC ROUTES (No Auth Required)
 */

// Super Admin Login
router.post('/super-admin/login', superAdminLogin);

// Company Registration (by Super Admin or self-signup)
router.post('/company/register', registerCompany);

// Company Admin Login
router.post('/company-admin/login', companyAdminLogin);

// User Login (Manager, KPO, Booker, etc.)
router.post('/user/login', userLogin);

// Refresh Token
router.post('/refresh-token', refreshToken);

/**
 * PROTECTED ROUTES
 */

// Logout (requires auth)
// router.post('/logout', authenticate, logout);

export default router;