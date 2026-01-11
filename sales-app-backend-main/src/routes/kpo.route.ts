// src/routes/kpo.routes.ts

import { Router } from 'express';
import {
  getPendingOrdersForKPO,
  approveOrder,
  rejectOrder,
  bulkApproveOrders,
  getKPODashboard,
  getKPOStats
} from '../controllers/kpo.controller.ts';
import { authenticate } from '../middleware/auth.middleware.ts';
import { isKPO } from '../middleware/role.middleware.ts';
import { companyScope } from '../middleware/company.middleware.ts';
import { setAccessScope } from '../middleware/accessControl.middleware.ts';

const router = Router();

/**
 * All routes require authentication and KPO role
 */
router.use(authenticate);
router.use(companyScope);
router.use(setAccessScope);
router.use(isKPO);

/**
 * KPO ORDER APPROVAL
 */

// Get pending orders for KPO
router.get('/pending-orders', getPendingOrdersForKPO);

// Approve order
router.post('/orders/:orderId/approve', approveOrder);

// Reject order
router.post('/orders/:orderId/reject', rejectOrder);

// Bulk approve orders
router.post('/orders/bulk-approve', bulkApproveOrders);

/**
 * KPO DASHBOARD
 */

// Get KPO dashboard
router.get('/dashboard', getKPODashboard);

// Get KPO statistics
router.get('/stats', getKPOStats);

export default router;