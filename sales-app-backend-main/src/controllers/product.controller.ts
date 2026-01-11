import { Request, Response } from 'express';
import Product from '../models/Product.model';
import Distributor from '../models/Distributor.model';
import StockLog from '../models/StockLog.model';
import Order from '../models/Order.model';
import mongoose from 'mongoose';

/**
 * 📦 GET ALL PRODUCTS
 */
export const getAllProducts = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const {
      page = 1,
      limit = 20,
      status,
      category,
      distributorId,
      search,
      lowStock = false,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    // Build query
    const query: any = { companyId };

    // Status filters
    if (status) query.status = status;
    if (category) query.category = category;
    if (distributorId) query.distributorId = distributorId;
    
    // Low stock filter
    if (lowStock === 'true') {
      query.currentStock = { $lt: 10 }; // Below 10 units
    }
    
    // Search
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    // Apply access scope filters
    const { filterByAccess } = await import('../middleware/accessControl.middleware');
    const accessFilter = filterByAccess(req, 'product');
    Object.assign(query, accessFilter);

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const products = await Product.find(query)
      .populate('distributorId', 'name code')
      .populate('createdBy', 'name')
      .populate('updatedBy', 'name')
      .sort({ [sortBy as string]: order === 'desc' ? -1 : 1 })
      .skip(skip)
      .limit(parseInt(limit as string))
      .select('-__v');

    const total = await Product.countDocuments(query);

    // Calculate stock summary
    const stockSummary = products.reduce((acc, product) => {
      acc.totalStock += product.currentStock || 0;
      acc.totalValue += (product.currentStock || 0) * (product.price || 0);
      
      if ((product.currentStock || 0) < (product.minimumStock || 10)) {
        acc.lowStockCount += 1;
      }
      
      if ((product.currentStock || 0) === 0) {
        acc.outOfStockCount += 1;
      }
      
      return acc;
    }, {
      totalStock: 0,
      totalValue: 0,
      lowStockCount: 0,
      outOfStockCount: 0
    });

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit as string)),
      currentPage: parseInt(page as string),
      stockSummary,
      data: products
    });
  } catch (error) {
    console.error('Get all products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching products'
    });
  }
};

/**
 * 📦 GET PRODUCT BY ID
 */
export const getProductById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    const product = await Product.findOne({ _id: id, companyId })
      .populate('distributorId', 'name code city address')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .select('-__v');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Get product stats
    const stats = await getProductStats(id);
    
    // Get recent stock logs
    const recentStockLogs = await StockLog.find({
      productId: id,
      companyId
    })
      .populate('performedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(10)
      .select('transactionType quantity previousStock newStock reason createdAt');

    // Get recent orders
    const recentOrders = await Order.find({
      companyId,
      'items.productId': id,
      status: 'approved'
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('shopId', 'shopName')
      .populate('bookerId', 'name')
      .select('orderNumber totalAmount status createdAt');

    res.status(200).json({
      success: true,
      data: {
        product,
        stats,
        recentActivity: {
          stockLogs: recentStockLogs,
          orders: recentOrders
        }
      }
    });
  } catch (error) {
    console.error('Get product by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching product'
    });
  }
};

/**
 * ➕ CREATE PRODUCT
 */
export const createProduct = async (req: Request, res: Response) => {
  try {
    const { companyId, user } = req;
    const productData = req.body;

    // Validation
    if (!productData.name || !productData.sku || !productData.distributorId) {
      return res.status(400).json({
        success: false,
        message: 'Name, SKU, and distributor are required'
      });
    }

    // Check if SKU already exists in this company
    const existingProduct = await Product.findOne({
      companyId,
      sku: productData.sku
    });

    if (existingProduct) {
      return res.status(400).json({
        success: false,
        message: 'SKU already exists in this company'
      });
    }

    // Check if distributor exists and belongs to company
    const distributor = await Distributor.findOne({
      _id: productData.distributorId,
      companyId
    });

    if (!distributor) {
      return res.status(404).json({
        success: false,
        message: 'Distributor not found'
      });
    }

    // Set default values
    const product = await Product.create({
      ...productData,
      companyId,
      createdBy: user.id,
      currentStock: productData.initialStock || 0,
      status: 'active'
    });

    // If initial stock provided, create stock log
    if (productData.initialStock && productData.initialStock > 0) {
      await StockLog.create({
        companyId,
        productId: product._id,
        distributorId: product.distributorId,
        transactionType: 'in',
        quantity: productData.initialStock,
        previousStock: 0,
        newStock: productData.initialStock,
        referenceType: 'manual',
        performedBy: user.id,
        reason: 'Initial stock'
      });
    }

    // Populate and send response
    const populatedProduct = await Product.findById(product._id)
      .populate('distributorId', 'name code')
      .populate('createdBy', 'name')
      .select('-__v');

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: populatedProduct
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating product'
    });
  }
};

/**
 * ✏️ UPDATE PRODUCT
 */
export const updateProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId, user } = req;
    const updates = req.body;

    // Find product
    const product = await Product.findOne({ _id: id, companyId });
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Prevent SKU change if already used
    if (updates.sku && updates.sku !== product.sku) {
      const existingSKU = await Product.findOne({
        companyId,
        sku: updates.sku,
        _id: { $ne: id }
      });

      if (existingSKU) {
        return res.status(400).json({
          success: false,
          message: 'SKU already exists'
        });
      }
    }

    // Remove non-updatable fields
    delete updates._id;
    delete updates.companyId;
    delete updates.createdAt;
    delete updates.updatedAt;
    delete updates.currentStock; // Use separate endpoint for stock updates

    // Update product
    Object.assign(product, updates);
    product.updatedBy = user.id;
    await product.save();

    // Populate and send response
    const updatedProduct = await Product.findById(id)
      .populate('distributorId', 'name code')
      .populate('createdBy', 'name')
      .populate('updatedBy', 'name')
      .select('-__v');

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating product'
    });
  }
};

/**
 * 🗑️ DELETE PRODUCT
 */
export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    // Check if product exists
    const product = await Product.findOne({ _id: id, companyId });
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if product has orders
    const orderCount = await Order.countDocuments({
      companyId,
      'items.productId': id
    });

    if (orderCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete product with ${orderCount} orders. Archive instead.`
      });
    }

    // Soft delete
    product.status = 'inactive';
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product deactivated successfully'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting product'
    });
  }
};

/**
 * 🟢 ACTIVATE PRODUCT
 */
export const activateProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    const product = await Product.findOneAndUpdate(
      { _id: id, companyId },
      { $set: { status: 'active' } },
      { new: true }
    )
      .populate('distributorId', 'name')
      .select('-__v');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product activated successfully',
      data: product
    });
  } catch (error) {
    console.error('Activate product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error activating product'
    });
  }
};

/**
 * 🔴 DEACTIVATE PRODUCT
 */
export const deactivateProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    const product = await Product.findOneAndUpdate(
      { _id: id, companyId },
      { $set: { status: 'inactive' } },
      { new: true }
    )
      .populate('distributorId', 'name')
      .select('-__v');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product deactivated successfully',
      data: product
    });
  } catch (error) {
    console.error('Deactivate product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deactivating product'
    });
  }
};

/**
 * 🏷️ GET PRODUCTS BY CATEGORY
 */
export const getProductsByCategory = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const { category } = req.params;
    const { distributorId, status = 'active' } = req.query;

    // Build query
    const query: any = { 
      companyId,
      category,
      status
    };

    if (distributorId) query.distributorId = distributorId;

    // Apply access scope filters
    const { filterByAccess } = await import('../middleware/accessControl.middleware');
    const accessFilter = filterByAccess(req, 'product');
    Object.assign(query, accessFilter);

    const products = await Product.find(query)
      .populate('distributorId', 'name code')
      .sort('name')
      .select('name sku price currentStock unit minimumStock');

    // Group by distributor
    const productsByDistributor = products.reduce((acc, product) => {
      const distributorName = product.distributorId?.name || 'Unknown';
      if (!acc[distributorName]) {
        acc[distributorName] = [];
      }
      acc[distributorName].push(product);
      return acc;
    }, {} as Record<string, any[]>);

    res.status(200).json({
      success: true,
      category,
      count: products.length,
      data: products,
      groupedByDistributor: productsByDistributor
    });
  } catch (error) {
    console.error('Get products by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching products by category'
    });
  }
};

/**
 * 📊 GET PRODUCT STOCK
 */
export const getProductStock = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;
    const { period = 'month' } = req.query;

    const product = await Product.findOne({ _id: id, companyId })
      .select('name sku currentStock minimumStock distributorId');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Calculate date range
    const { startDate, endDate } = getDateRange(period as string);

    // Get stock history
    const stockHistory = await StockLog.find({
      productId: id,
      companyId,
      createdAt: { $gte: startDate, $lte: endDate }
    })
      .populate('performedBy', 'name')
      .sort({ createdAt: -1 });

    // Get stock movement summary
    const stockSummary = await StockLog.aggregate([
      {
        $match: {
          productId: new mongoose.Types.ObjectId(id),
          companyId: new mongoose.Types.ObjectId(companyId),
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$transactionType',
          totalQuantity: { $sum: '$quantity' },
          count: { $sum: 1 }
        }
      }
    ]);

    // Get recent orders with this product
    const recentOrders = await Order.find({
      companyId,
      'items.productId': id,
      createdAt: { $gte: startDate, $lte: endDate }
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('shopId', 'shopName')
      .select('orderNumber items totalAmount status createdAt');

    // Calculate stock days (based on average daily sales)
    const stockDays = await calculateStockDays(id, companyId);

    res.status(200).json({
      success: true,
      data: {
        product: {
          _id: product._id,
          name: product.name,
          sku: product.sku,
          currentStock: product.currentStock,
          minimumStock: product.minimumStock,
          stockDays,
          status: product.currentStock > (product.minimumStock || 10) ? 
            'healthy' : product.currentStock > 0 ? 'low' : 'out'
        },
        summary: {
          period: {
            start: startDate,
            end: endDate,
            label: period
          },
          movements: stockSummary.reduce((acc, item) => {
            acc[item._id] = {
              quantity: item.totalQuantity,
              count: item.count
            };
            return acc;
          }, {} as Record<string, any>),
          netChange: stockSummary.reduce((acc, item) => {
            if (item._id === 'in') return acc + item.totalQuantity;
            if (item._id === 'out') return acc - item.totalQuantity;
            return acc;
          }, 0)
        },
        history: stockHistory,
        recentOrders
      }
    });
  } catch (error) {
    console.error('Get product stock error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching product stock'
    });
  }
};

/**
 * 🔄 UPDATE PRODUCT STOCK
 */
export const updateProductStock = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId, user } = req;
    const { 
      quantity, 
      transactionType, 
      reason, 
      notes,
      referenceType = 'manual',
      referenceId
    } = req.body;

    // Validation
    if (!quantity || !transactionType || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Quantity, transaction type, and reason are required'
      });
    }

    if (!['in', 'out', 'adjustment'].includes(transactionType)) {
      return res.status(400).json({
        success: false,
        message: 'Transaction type must be "in", "out", or "adjustment"'
      });
    }

    if (quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than 0'
      });
    }

    // Find product
    const product = await Product.findOne({ _id: id, companyId });
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check stock availability for out transactions
    if (transactionType === 'out' && product.currentStock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available: ${product.currentStock}, Requested: ${quantity}`
      });
    }

    // Calculate new stock
    const previousStock = product.currentStock;
    let newStock = previousStock;
    
    switch (transactionType) {
      case 'in':
        newStock = previousStock + quantity;
        break;
      case 'out':
        newStock = previousStock - quantity;
        break;
      case 'adjustment':
        newStock = quantity; // Direct adjustment
        break;
    }

    // Update product stock
    product.currentStock = newStock;
    product.updatedBy = user.id;
    product.lastStockUpdate = new Date();
    await product.save();

    // Create stock log
    const stockLog = await StockLog.create({
      companyId,
      productId: product._id,
      distributorId: product.distributorId,
      transactionType,
      quantity: transactionType === 'adjustment' ? Math.abs(newStock - previousStock) : quantity,
      previousStock,
      newStock,
      referenceType,
      referenceId,
      performedBy: user.id,
      reason,
      notes
    });

    // Update distributor stock value if applicable
    if (product.price && transactionType === 'in') {
      await Distributor.findByIdAndUpdate(
        product.distributorId,
        { $inc: { currentStockValue: quantity * product.price } }
      );
    } else if (product.price && transactionType === 'out') {
      await Distributor.findByIdAndUpdate(
        product.distributorId,
        { $inc: { currentStockValue: -(quantity * product.price) } }
      );
    }

    // Populate stock log
    const populatedStockLog = await StockLog.findById(stockLog._id)
      .populate('performedBy', 'name')
      .select('-__v');

    res.status(200).json({
      success: true,
      message: 'Stock updated successfully',
      data: {
        product: {
          _id: product._id,
          name: product.name,
          sku: product.sku,
          previousStock,
          newStock,
          change: newStock - previousStock
        },
        transaction: populatedStockLog
      }
    });
  } catch (error) {
    console.error('Update product stock error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating product stock'
    });
  }
};

/**
 * 📈 GET PRODUCT STOCK HISTORY
 */
export const getProductStockHistory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;
    const {
      page = 1,
      limit = 20,
      transactionType,
      fromDate,
      toDate,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    // Build query
    const query: any = { 
      productId: id,
      companyId
    };

    if (transactionType) query.transactionType = transactionType;
    
    // Date range
    if (fromDate || toDate) {
      query.createdAt = {};
      if (fromDate) query.createdAt.$gte = new Date(fromDate as string);
      if (toDate) query.createdAt.$lte = new Date(toDate as string);
    }

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const stockLogs = await StockLog.find(query)
      .populate('performedBy', 'name email')
      .populate('referenceId', 'orderNumber') // For orders
      .sort({ [sortBy as string]: order === 'desc' ? -1 : 1 })
      .skip(skip)
      .limit(parseInt(limit as string))
      .select('-__v');

    const total = await StockLog.countDocuments(query);

    // Get summary
    const summary = await StockLog.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalIn: { 
            $sum: { $cond: [{ $eq: ['$transactionType', 'in'] }, '$quantity', 0] } 
          },
          totalOut: { 
            $sum: { $cond: [{ $eq: ['$transactionType', 'out'] }, '$quantity', 0] } 
          },
          totalAdjustments: { 
            $sum: { $cond: [{ $eq: ['$transactionType', 'adjustment'] }, 1, 0] } 
          }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      count: stockLogs.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit as string)),
      currentPage: parseInt(page as string),
      summary: summary[0] || {
        totalIn: 0,
        totalOut: 0,
        totalAdjustments: 0
      },
      data: stockLogs
    });
  } catch (error) {
    console.error('Get product stock history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching stock history'
    });
  }
};

// 🔧 HELPER FUNCTIONS

async function getProductStats(productId: string) {
  try {
    const product = await Product.findById(productId);
    if (!product) return null;

    const [
      totalOrders,
      totalSold,
      stockValue,
      monthlySales,
      stockLogsCount
    ] = await Promise.all([
      // Total orders
      Order.countDocuments({
        'items.productId': productId,
        status: 'approved'
      }),
      
      // Total quantity sold
      Order.aggregate([
        {
          $match: {
            'items.productId': new mongoose.Types.ObjectId(productId),
            status: 'approved'
          }
        },
        { $unwind: '$items' },
        {
          $match: {
            'items.productId': new mongoose.Types.ObjectId(productId)
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$items.quantity' }
          }
        }
      ]),
      
      // Current stock value
      product.currentStock * (product.price || 0),
      
      // Monthly sales (last 6 months)
      Order.aggregate([
        {
          $match: {
            'items.productId': new mongoose.Types.ObjectId(productId),
            status: 'approved',
            createdAt: { 
              $gte: new Date(new Date().setMonth(new Date().getMonth() - 6))
            }
          }
        },
        { $unwind: '$items' },
        {
          $match: {
            'items.productId': new mongoose.Types.ObjectId(productId)
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' }
            },
            quantity: { $sum: '$items.quantity' },
            value: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 6 }
      ]),
      
      // Stock logs count
      StockLog.countDocuments({ productId })
    ]);

    return {
      orders: {
        total: totalOrders,
        totalSold: totalSold[0]?.total || 0,
        averageMonthly: totalOrders / 6 // Approximation
      },
      stock: {
        current: product.currentStock || 0,
        minimum: product.minimumStock || 10,
        value: stockValue,
        days: await calculateStockDays(productId, product.companyId.toString())
      },
      sales: {
        monthly: monthlySales.map(item => ({
          month: `${item._id.year}-${item._id.month}`,
          quantity: item.quantity,
          value: item.value
        })),
        trend: calculateSalesTrend(monthlySales)
      },
      activity: {
        stockUpdates: stockLogsCount,
        lastUpdate: product.lastStockUpdate || product.updatedAt
      }
    };
  } catch (error) {
    console.error('Get product stats error:', error);
    return null;
  }
}

async function calculateStockDays(productId: string, companyId: string) {
  try {
    // Get average daily sales (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailySales = await Order.aggregate([
      {
        $match: {
          'items.productId': new mongoose.Types.ObjectId(productId),
          status: 'approved',
          createdAt: { $gte: thirtyDaysAgo }
        }
      },
      { $unwind: '$items' },
      {
        $match: {
          'items.productId': new mongoose.Types.ObjectId(productId)
        }
      },
      {
        $group: {
          _id: null,
          totalSold: { $sum: '$items.quantity' },
          days: { $addToSet: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } } }
        }
      }
    ]);

    if (dailySales.length === 0 || dailySales[0].days.length === 0) {
      return 0; // No sales data
    }

    const totalSold = dailySales[0].totalSold;
    const activeDays = dailySales[0].days.length;
    const averageDailySales = totalSold / activeDays;

    // Get current stock
    const product = await Product.findById(productId);
    const currentStock = product?.currentStock || 0;

    // Calculate stock days
    if (averageDailySales <= 0) {
      return currentStock > 0 ? 999 : 0; // Infinite stock days if no sales
    }

    return Math.floor(currentStock / averageDailySales);
  } catch (error) {
    console.error('Calculate stock days error:', error);
    return 0;
  }
}

function calculateSalesTrend(monthlySales: any[]) {
  if (monthlySales.length < 2) return 'stable';
  
  const recentSales = monthlySales.slice(-2);
  const current = recentSales[1]?.quantity || 0;
  const previous = recentSales[0]?.quantity || 0;
  
  if (previous === 0) return current > 0 ? 'increasing' : 'stable';
  
  const change = ((current - previous) / previous) * 100;
  
  if (change > 20) return 'increasing';
  if (change < -20) return 'decreasing';
  return 'stable';
}

function getDateRange(period: string) {
  const now = new Date();
  let startDate, endDate;
  
  switch (period) {
    case 'today':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      break;
    case 'week':
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 7);
      endDate = new Date(now);
      break;
    case 'month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      break;
    case 'quarter':
      const quarter = Math.floor(now.getMonth() / 3);
      startDate = new Date(now.getFullYear(), quarter * 3, 1);
      endDate = new Date(now.getFullYear(), quarter * 3 + 3, 0);
      break;
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1);
      endDate = new Date(now.getFullYear(), 11, 31);
      break;
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  }
  
  return { startDate, endDate };
}

export default {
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
};