
// src/routes/company.routes.ts

import { Router } from 'express';
import {
  getAllCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
  activateCompany,
  deactivateCompany,
  suspendCompany,
  getCompanyStats
} from '../controllers/company.controller.ts';
import { authenticate } from '../middleware/auth.middleware.ts';
import { isSuperAdmin } from '../middleware/role.middleware.ts';

const router = Router();

/**
 * All routes require authentication
 */
router.use(authenticate);

/**
 * SUPER ADMIN ONLY ROUTES
 */

// Get all companies (with filters)
router.get('/', isSuperAdmin, getAllCompanies);

// Get company by ID
router.get('/:id', isSuperAdmin, getCompanyById);

// Create company
router.post('/', isSuperAdmin, createCompany);

// Update company
router.put('/:id', isSuperAdmin, updateCompany);

// Delete company
router.delete('/:id', isSuperAdmin, deleteCompany);

// Activate company
router.patch('/:id/activate', isSuperAdmin, activateCompany);

// Deactivate company
router.patch('/:id/deactivate', isSuperAdmin, deactivateCompany);

// Suspend company
router.patch('/:id/suspend', isSuperAdmin, suspendCompany);

// Get company statistics
router.get('/:id/stats', isSuperAdmin, getCompanyStats);

export default router;