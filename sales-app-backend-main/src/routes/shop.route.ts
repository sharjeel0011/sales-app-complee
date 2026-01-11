// src/routes/shop.routes.ts

import { Router } from 'express';
import {
  getAllShops,
  getShopById,
  createShop,
  updateShop,
  deleteShop,
  approveShop,
  rejectShop,
  getShopsByRoute,
  getShopsByStatus,
  getPendingShops,
  getShopStats,
  getShopOrderHistory,
  getShopPaymentHistory
} from '../controllers/shop.controller.ts';
import { authenticate } from '../middleware/auth.middleware.ts';
import { isManagerOrAbove } from '../middleware/role.middleware.ts';
import { companyScope } from '../middleware/company.middleware.ts';
import { setAccessScope, checkPermission } from '../middleware/accessControl.middleware.ts';

const router = Router();

/**
 * All routes require authentication
 */
router.use(authenticate);
router.use(companyScope);
router.use(setAccessScope);

/**
 * SHOP MANAGEMENT
 */

// Get all shops (filtered by access)
router.get('/', checkPermission('viewShops'), getAllShops);

// Get pending shops (for approval)
router.get('/pending', isManagerOrAbove, getPendingShops);

// Get shops by status
router.get('/status/:status', getShopsByStatus);

// Get shops by route
router.get('/route/:routeId', getShopsByRoute);

// Get shop by ID
router.get('/:id', checkPermission('viewShops'), getShopById);

// Create shop (Booker can add)
router.post('/', checkPermission('createShop'), createShop);

// Update shop
router.put('/:id', checkPermission('updateShop'), updateShop);

// Delete shop
router.delete('/:id', isManagerOrAbove, deleteShop);

/**
 * APPROVAL WORKFLOW
 */

// Approve shop (Manager/Admin)
router.patch('/:id/approve', checkPermission('approveShop'), approveShop);

// Reject shop
router.patch('/:id/reject', checkPermission('approveShop'), rejectShop);

/**
 * SHOP DETAILS
 */

// Get shop statistics
router.get('/:id/stats', getShopStats);

// Get shop order history
router.get('/:id/orders', getShopOrderHistory);

// Get shop payment history
router.get('/:id/payments', getShopPaymentHistory);

export default router;