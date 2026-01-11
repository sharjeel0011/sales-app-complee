// src/routes/order.routes.ts

import { Router } from 'express';
import {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrder,
  cancelOrder,
  getPendingOrders,
  getOrdersByShop,
  getOrdersByBooker,
  getOrdersByStatus,
  getOrderStats
} from '../controllers/order.controller.ts';
import { authenticate } from '../middleware/auth.middleware.ts';
import { companyScope } from '../middleware/company.middleware.ts';
import { setAccessScope } from '../middleware/accessControl.middleware.ts';
import { checkPermission } from '../middleware/accessControl.middleware.ts';

const router = Router();

/**
 * All routes require authentication
 */
router.use(authenticate);
router.use(companyScope);
router.use(setAccessScope);

/**
 * ORDER MANAGEMENT
 */

// Get all orders (filtered by access)
router.get('/', checkPermission('viewOrders'), getAllOrders);

// Get pending orders
router.get('/pending', checkPermission('viewOrders'), getPendingOrders);

// Get orders by status
router.get('/status/:status', getOrdersByStatus);

// Get orders by shop
router.get('/shop/:shopId', getOrdersByShop);

// Get orders by booker
router.get('/booker/:bookerId', getOrdersByBooker);

// Get order by ID
router.get('/:id', checkPermission('viewOrders'), getOrderById);

// Create order (Booker)
router.post('/', checkPermission('createOrder'), createOrder);

// Update order
router.put('/:id', checkPermission('updateOrder'), updateOrder);

// Cancel order
router.patch('/:id/cancel', cancelOrder);

/**
 * STATS
 */

// Get order statistics
router.get('/stats/summary', getOrderStats);

export default router;