// src/routes/product.routes.ts

import { Router } from 'express';
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  activateProduct,
  deactivateProduct,
  getProductsByCategory,
  getProductStock,
  updateProductStock,
  getProductStockHistory
} from '../controllers/product.controller.ts';
import { authenticate } from '../middleware/auth.middleware.ts';
import { isCompanyAdmin } from '../middleware/role.middleware.ts';
import { companyScope } from '../middleware/company.middleware.ts';
import { checkPermission } from '../middleware/accessControl.middleware.ts';

const router = Router();

/**
 * All routes require authentication
 */
router.use(authenticate);
router.use(companyScope);

/**
 * PRODUCT MANAGEMENT
 */

// Get all products
router.get('/', checkPermission('viewProducts'), getAllProducts);

// Get products by category
router.get('/category/:category', getProductsByCategory);

// Get product by ID
router.get('/:id', checkPermission('viewProducts'), getProductById);

// Create product
router.post('/', checkPermission('createProduct'), createProduct);

// Update product
router.put('/:id', checkPermission('updateProduct'), updateProduct);

// Delete product
router.delete('/:id', isCompanyAdmin, deleteProduct);

// Activate product
router.patch('/:id/activate', isCompanyAdmin, activateProduct);

// Deactivate product
router.patch('/:id/deactivate', isCompanyAdmin, deactivateProduct);

/**
 * STOCK MANAGEMENT
 */

// Get product stock
router.get('/:id/stock', checkPermission('viewStock'), getProductStock);

// Update product stock
router.patch('/:id/stock', checkPermission('updateStock'), updateProductStock);

// Get stock history
router.get('/:id/stock/history', getProductStockHistory);

export default router;