// src/routes/attendance.routes.ts

import { Router } from 'express';
import {
  checkIn,
  checkOut,
  getTodayAttendance,
  getAttendanceHistory,
  getAttendanceByUser,
  getAttendanceByDate,
  getAttendanceStats
} from '../controllers/attendance.controller.ts';
import { authenticate } from '../middleware/auth.middleware.ts';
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
 * ATTENDANCE MANAGEMENT
 */

// Check in
router.post('/check-in', checkIn);

// Check out
router.post('/check-out', checkOut);

// Get today's attendance
router.get('/today', getTodayAttendance);

// Get attendance history
router.get('/history', getAttendanceHistory);

// Get attendance by user
router.get('/user/:userId', getAttendanceByUser);

// Get attendance by date
router.get('/date/:date', getAttendanceByDate);

// Get attendance statistics
router.get('/stats', getAttendanceStats);

export default router;