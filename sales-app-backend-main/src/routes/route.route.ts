// src/routes/route.routes.ts

import { Router } from 'express';
import {
  getAllRoutes,
  getRouteById,
  createRoute,
  updateRoute,
  deleteRoute,
  activateRoute,
  deactivateRoute,
  assignBookerToRoute,
  unassignBookerFromRoute,
  addShopToRoute,
  removeShopFromRoute,
  getRouteShops,
  getRouteStats
} from '../controllers/route.controller.ts';
import { authenticate } from '../middleware/auth.middleware.ts';
import { isManagerOrAbove } from '../middleware/role.middleware.ts';
import { companyScope } from '../middleware/company.middleware.ts';
import { setAccessScope } from '../middleware/accessControl.middleware.ts';

const router = Router();

/**
 * All routes require authentication
 */
router.use(authenticate);
router.use(companyScope);
router.use(setAccessScope);

/**
 * ROUTE MANAGEMENT
 */

// Get all routes (filtered by access)
router.get('/', getAllRoutes);

// Get route by ID
router.get('/:id', getRouteById);

// Create route
router.post('/', isManagerOrAbove, createRoute);

// Update route
router.put('/:id', isManagerOrAbove, updateRoute);

// Delete route
router.delete('/:id', isManagerOrAbove, deleteRoute);

// Activate route
router.patch('/:id/activate', isManagerOrAbove, activateRoute);

// Deactivate route
router.patch('/:id/deactivate', isManagerOrAbove, deactivateRoute);

/**
 * BOOKER ASSIGNMENT
 */

// Assign booker to route
router.post('/:id/assign-booker', isManagerOrAbove, assignBookerToRoute);

// Unassign booker from route
router.post('/:id/unassign-booker', isManagerOrAbove, unassignBookerFromRoute);

/**
 * SHOP MANAGEMENT
 */

// Add shop to route
router.post('/:id/shops/add', isManagerOrAbove, addShopToRoute);

// Remove shop from route
router.post('/:id/shops/remove', isManagerOrAbove, removeShopFromRoute);

// Get route shops
router.get('/:id/shops', getRouteShops);

/**
 * STATS
 */

// Get route statistics
router.get('/:id/stats', getRouteStats);

export default router;