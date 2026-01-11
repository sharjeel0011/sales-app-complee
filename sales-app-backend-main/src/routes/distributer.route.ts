// src/routes/distributor.routes.ts

import { Router } from 'express';
import {
  getAllDistributors,
  getDistributorById,
  createDistributor,
  updateDistributor,
  deleteDistributor,
  activateDistributor,
  deactivateDistributor,
  getDistributorsByCity,
  assignKPOToDistributor,
  assignManagerToDistributor,
  getDistributorStats,
  getDistributorRoutes
} from '../controllers/distributor.controller.ts';
import { authenticate } from '../middleware/auth.middleware.ts';
import { isCompanyAdminOrCityCoordinator } from '../middleware/role.middleware.ts';
import { companyScope } from '../middleware/company.middleware.ts';
import { setAccessScope } from '../middleware/accessControl.middleware.ts';

const router = Router();

/**
 * All routes require authentication
 */
router.use(authenticate);
router.use(companyScope);
router.use(setAccessScope); // Apply access control based on role

/**
 * DISTRIBUTOR MANAGEMENT ROUTES
 */

// Get all distributors (filtered by access)
router.get('/', getAllDistributors);

// Get distributors by city
router.get('/city/:city', getDistributorsByCity);

// Get distributor by ID
router.get('/:id', getDistributorById);

// Create distributor
router.post('/', isCompanyAdminOrCityCoordinator, createDistributor);

// Update distributor
router.put('/:id', isCompanyAdminOrCityCoordinator, updateDistributor);

// Delete distributor
router.delete('/:id', isCompanyAdminOrCityCoordinator, deleteDistributor);

// Activate distributor
router.patch('/:id/activate', isCompanyAdminOrCityCoordinator, activateDistributor);

// Deactivate distributor
router.patch('/:id/deactivate', isCompanyAdminOrCityCoordinator, deactivateDistributor);

/**
 * ASSIGNMENT ROUTES
 */

// Assign KPO to distributor
router.post('/:id/assign-kpo', isCompanyAdminOrCityCoordinator, assignKPOToDistributor);

// Assign Manager to distributor
router.post('/:id/assign-manager', isCompanyAdminOrCityCoordinator, assignManagerToDistributor);

/**
 * STATS & ROUTES
 */

// Get distributor statistics
router.get('/:id/stats', getDistributorStats);

// Get distributor routes
router.get('/:id/routes', getDistributorRoutes);

export default router;