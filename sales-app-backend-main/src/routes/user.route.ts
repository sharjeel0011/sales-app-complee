
// src/routes/user.routes.ts

import { Router } from 'express';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  activateUser,
  deactivateUser,
  suspendUser,
  resetUserPassword,
  assignDistributorToUser,
  assignRouteToUser,
  getUsersByRole,
  getUsersByCity,
  getUsersByDistributor
} from '../controllers/user.controller.ts';
import { authenticate } from '../middleware/auth.middleware.ts';
import { isCompanyAdmin, isManagerOrAbove } from '../middleware/role.middleware.ts';
import { companyScope } from '../middleware/company.middleware.ts';

const router = Router();

/**
 * All routes require authentication
 */
router.use(authenticate);
router.use(companyScope); // Ensure user can only access their company data

/**
 * USER MANAGEMENT ROUTES
 */

// Get all users (filtered by company)
router.get('/', isManagerOrAbove, getAllUsers);

// Get users by role
router.get('/role/:role', isManagerOrAbove, getUsersByRole);

// Get users by city
router.get('/city/:city', isManagerOrAbove, getUsersByCity);

// Get users by distributor
router.get('/distributor/:distributorId', isManagerOrAbove, getUsersByDistributor);

// Get user by ID
router.get('/:id', getUserById);

// Create user (Company Admin or Manager)
router.post('/', isCompanyAdmin, createUser);

// Update user
router.put('/:id', isCompanyAdmin, updateUser);

// Delete user
router.delete('/:id', isCompanyAdmin, deleteUser);

// Activate user
router.patch('/:id/activate', isCompanyAdmin, activateUser);

// Deactivate user
router.patch('/:id/deactivate', isCompanyAdmin, deactivateUser);

// Suspend user
router.patch('/:id/suspend', isCompanyAdmin, suspendUser);

// Reset user password
router.post('/:id/reset-password', isCompanyAdmin, resetUserPassword);

/**
 * ASSIGNMENT ROUTES
 */

// Assign distributor to user (Manager/KPO)
router.post('/:id/assign-distributor', isCompanyAdmin, assignDistributorToUser);

// Assign route to user (Booker)
router.post('/:id/assign-route', isCompanyAdmin, assignRouteToUser);

export default router;