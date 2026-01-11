// src/routes/index.ts

import { Router } from 'express';
import authRoutes from './auth.route.ts';
import companyRoutes from './company.route.ts';
import userRoutes from './user.route.ts';
import distributorRoutes from './distributor.route.ts';
import routeRoutes from './route.route.ts';
import shopRoutes from './shop.route.ts';
import productRoutes from './product.route.ts';
import orderRoutes from './order.route.ts';
import kpoRoutes from './kpo.route.ts';
import attendanceRoutes from './attendance.route.ts';
import syncRoutes from './sync.route.ts';

const router = Router();

/**
 * API v1 Routes
 */

// Health check
router.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Sales & Distribution API is running',
    timestamp: new Date().toISOString()
  });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/companies', companyRoutes);
router.use('/users', userRoutes);
router.use('/distributors', distributorRoutes);
router.use('/routes', routeRoutes);
router.use('/shops', shopRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);
router.use('/kpo', kpoRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/sync', syncRoutes);

export default router;