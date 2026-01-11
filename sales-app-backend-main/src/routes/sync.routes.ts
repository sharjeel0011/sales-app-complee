// src/routes/sync.routes.ts

import { Router } from 'express';
import {
  syncQueue,
  getSyncStatus,
  resolveSyncConflict
} from '../controllers/sync.controller.ts';
import { authenticate } from '../middleware/auth.middleware.ts';
import { companyScope } from '../middleware/company.middleware.ts';

const router = Router();

/**
 * All routes require authentication
 */
router.use(authenticate);
router.use(companyScope);

/**
 * OFFLINE SYNC
 */

// Bulk sync endpoint
router.post('/queue', syncQueue);

// Get sync status
router.get('/status', getSyncStatus);

// Resolve sync conflict
router.post('/resolve-conflict', resolveSyncConflict);

export default router;