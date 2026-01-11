import type { Request, Response } from 'express';
import Order from '../models/Order.model';
import Distributor from '../models/Distributor.model';
import Shop from '../models/Shop.model';
import Product from '../models/Product.model';
import StockLog from '../models/StockLog.model';
import User from '../models/User.model';

/**
 * 📋 GET PENDING ORDERS FOR KPO
 */
export const getPendingOrdersForKPO = async (req: Request, res: Response) => {
  try {
    const { companyId, user } = req;
    const {
      page = 1,
      limit = 20,
      distributorId,
      bookerId,
      fromDate,
      toDate,
      search,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    // Build query for KPO's assigned distributors
    const query: any = { 
      companyId,
      status: 'pending',
      orderStatus: 'pending'
    };

    // KPO can only see orders from their assigned distributors
    if (user.assignedDistributorIds && user.assignedDistributorIds.length > 0) {
      query.distributorId = { $in: user.assignedDistributorIds };
    } else {
      // If no distributors assigned, return empty
      return res.status(200).json({
        success: true,
        count: 0,
        total: 0,
        data: []
      });
    }

    // Additional filters
    if (distributorId) query.distributorId = distributorId;
    if (bookerId) query.bookerId = bookerId;
    
    // Date range
    if (fromDate || toDate) {
      query.createdAt = {};
      if (fromDate) query.createdAt.$gte = new Date(fromDate as string);
      if (toDate) query.createdAt.$lte = new Date(toDate as string);
    }
    
    // Search by shop name or order number
    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'shopDetails.shopName': { $regex: search, $options: 'i' } }
      ];
    }

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const orders = await Order.find(query)
      .populate('shopId', 'shopName ownerName phone address')
      .populate('bookerId', 'name phone')
      .populate('distributorId', 'name code city')
      .populate('items.productId', 'name sku price unit')
      .sort({ [sortBy as string]: order === 'desc' ? -1 : 1 })
      .skip(skip)
      .limit(parseInt(limit as string))
      .select('-__v');

    const total = await Order.countDocuments(query);

    // Calculate totals
    let totalAmount = 0;
    let totalItems = 0;
    
    orders.forEach(order => {
      totalAmount += order.totalAmount || 0;
      totalItems += order.items?.length || 0;
    });

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit as string)),
      currentPage: parseInt(page as string),
      summary: {
        totalAmount,
        totalItems,
        averageOrderValue: orders.length > 0 ? totalAmount / orders.length : 0
      },
      data: orders
    });
  } catch (error) {
    console.error('Get pending orders for KPO error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching pending orders'
    });
  }
};

/**
 * ✅ APPROVE ORDER (KPO)
 */
export const approveOrder = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;
    const { companyId, user } = req;
    const { notes, deliveryDate } = req.body;

    // Find order
    const order = await Order.findOne({ 
      _id: orderId, 
      companyId,
      status: 'pending'
    })
      .populate('items.productId', 'name sku currentStock')
      .populate('distributorId', '_id');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Pending order not found'
      });
    }

    // Check if KPO has access to this distributor
    if (!user.assignedDistributorIds?.includes(order.distributorId?._id.toString())) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You cannot approve orders from this distributor.'
      });
    }

    // Check stock availability
    const stockCheckResults = await checkStockAvailability(order.items, order.distributorId?._id);
    
    if (!stockCheckResults.allAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient stock',
        unavailableItems: stockCheckResults.unavailableItems
      });
    }

    // Update order
    order.status = 'approved';
    order.orderStatus = 'confirmed';
    order.approvedBy = user.id;
    order.approvedAt = new Date();
    order.deliveryDate = deliveryDate ? new Date(deliveryDate) : new Date(Date.now() + 24 * 60 * 60 * 1000); // Tomorrow
    order.notes = notes || order.notes;
    
    await order.save();

    // Reduce stock
    await reduceStock(order.items, order.distributorId?._id, user.id, order._id);

    // Create stock logs
    await createStockLogs(order.items, order.distributorId?._id, user.id, order._id, 'out');

    // Update distributor stock value
    await updateDistributorStock(order.distributorId?._id, order.totalAmount, 'decrease');

    // Populate and return updated order
    const updatedOrder = await Order.findById(orderId)
      .populate('shopId', 'shopName ownerName')
      .populate('bookerId', 'name')
      .populate('approvedBy', 'name')
      .populate('items.productId', 'name sku price')
      .select('-__v');

    res.status(200).json({
      success: true,
      message: 'Order approved successfully',
      data: updatedOrder
    });
  } catch (error) {
    console.error('Approve order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error approving order'
    });
  }
};

/**
 * ❌ REJECT ORDER (KPO)
 */
export const rejectOrder = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;
    const { companyId, user } = req;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'Rejection reason is required'
      });
    }

    // Find order
    const order = await Order.findOne({ 
      _id: orderId, 
      companyId,
      status: 'pending'
    })
      .populate('distributorId', '_id');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Pending order not found'
      });
    }

    // Check if KPO has access to this distributor
    if (!user.assignedDistributorIds?.includes(order.distributorId?._id.toString())) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You cannot reject orders from this distributor.'
      });
    }

    // Update order
    order.status = 'rejected';
    order.orderStatus = 'cancelled';
    order.rejectedBy = user.id;
    order.rejectedAt = new Date();
    order.rejectionReason = reason;
    
    await order.save();

    // Notify booker (you can add notification logic here)
    // Example: sendNotification(order.bookerId, 'order_rejected', { orderId, reason });

    res.status(200).json({
      success: true,
      message: 'Order rejected successfully',
      data: {
        _id: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        rejectionReason: reason,
        rejectedAt: order.rejectedAt
      }
    });
  } catch (error) {
    console.error('Reject order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error rejecting order'
    });
  }
};

/**
 * 📦 BULK APPROVE ORDERS (KPO)
 */
export const bulkApproveOrders = async (req: Request, res: Response) => {
  try {
    const { companyId, user } = req;
    const { orderIds, notes } = req.body;

    if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'orderIds array is required with at least one order ID'
      });
    }

    // Get all pending orders
    const orders = await Order.find({
      _id: { $in: orderIds },
      companyId,
      status: 'pending'
    })
      .populate('items.productId', 'name sku currentStock')
      .populate('distributorId', '_id');

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No pending orders found'
      });
    }

    // Filter orders that KPO has access to
    const accessibleOrders = orders.filter(order => 
      user.assignedDistributorIds?.includes(order.distributorId?._id.toString())
    );

    if (accessibleOrders.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You cannot approve these orders.'
      });
    }

    const results = {
      approved: [] as any[],
      failed: [] as any[],
      insufficientStock: [] as any[]
    };

    // Process each order
    for (const order of accessibleOrders) {
      try {
        // Check stock availability
        const stockCheck = await checkStockAvailability(order.items, order.distributorId?._id);
        
        if (!stockCheck.allAvailable) {
          results.insufficientStock.push({
            orderId: order._id,
            orderNumber: order.orderNumber,
            unavailableItems: stockCheck.unavailableItems
          });
          continue;
        }

        // Update order
        order.status = 'approved';
        order.orderStatus = 'confirmed';
        order.approvedBy = user.id;
        order.approvedAt = new Date();
        order.notes = notes || order.notes;
        
        await order.save();

        // Reduce stock
        await reduceStock(order.items, order.distributorId?._id, user.id, order._id);

        // Create stock logs
        await createStockLogs(order.items, order.distributorId?._id, user.id, order._id, 'out');

        results.approved.push({
          orderId: order._id,
          orderNumber: order.orderNumber,
          totalAmount: order.totalAmount
        });
      } catch (error) {
        console.error(`Error processing order ${order.orderNumber}:`, error);
        results.failed.push({
          orderId: order._id,
          orderNumber: order.orderNumber,
          error: error.message
        });
      }
    }

    // Update distributor stock values
    const totalApprovedAmount = results.approved.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
    if (accessibleOrders[0]?.distributorId) {
      await updateDistributorStock(accessibleOrders[0].distributorId._id, totalApprovedAmount, 'decrease');
    }

    res.status(200).json({
      success: true,
      message: `Bulk approval completed. Approved: ${results.approved.length}, Failed: ${results.failed.length}, Insufficient Stock: ${results.insufficientStock.length}`,
      data: results
    });
  } catch (error) {
    console.error('Bulk approve orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error in bulk approval'
    });
  }
};

/**
 * 📊 GET KPO DASHBOARD
 */
export const getKPODashboard = async (req: Request, res: Response) => {
  try {
    const { companyId, user } = req;
    const { period = 'today' } = req.query; // today, week, month, year

    // Calculate date range based on period
    let startDate, endDate;
    const now = new Date();
    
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
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        endDate = new Date(now.getFullYear(), 11, 31);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    }

    // Get KPO's assigned distributors
    const distributorIds = user.assignedDistributorIds || [];
    
    if (distributorIds.length === 0) {
      return res.status(200).json({
        success: true,
        data: getEmptyDashboard()
      });
    }

    // Get dashboard data
    const [
      pendingOrdersCount,
      approvedOrdersCount,
      rejectedOrdersCount,
      totalOrdersValue,
      topProducts,
      recentOrders,
      distributorStock,
      lowStockProducts
    ] = await Promise.all([
      // Pending orders count
      Order.countDocuments({
        companyId,
        distributorId: { $in: distributorIds },
        status: 'pending',
        createdAt: { $gte: startDate, $lte: endDate }
      }),
      
      // Approved orders count
      Order.countDocuments({
        companyId,
        distributorId: { $in: distributorIds },
        status: 'approved',
        createdAt: { $gte: startDate, $lte: endDate }
      }),
      
      // Rejected orders count
      Order.countDocuments({
        companyId,
        distributorId: { $in: distributorIds },
        status: 'rejected',
        createdAt: { $gte: startDate, $lte: endDate }
      }),
      
      // Total orders value
      Order.aggregate([
        {
          $match: {
            companyId,
            distributorId: { $in: distributorIds },
            status: 'approved',
            createdAt: { $gte: startDate, $lte: endDate }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$totalAmount' },
            count: { $sum: 1 }
          }
        }
      ]),
      
      // Top products
      Order.aggregate([
        {
          $match: {
            companyId,
            distributorId: { $in: distributorIds },
            status: 'approved',
            createdAt: { $gte: startDate, $lte: endDate }
          }
        },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.productId',
            totalQuantity: { $sum: '$items.quantity' },
            totalValue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
          }
        },
        { $sort: { totalQuantity: -1 } },
        { $limit: 5 }
      ]),
      
      // Recent orders
      Order.find({
        companyId,
        distributorId: { $in: distributorIds },
        status: 'approved',
        createdAt: { $gte: startDate, $lte: endDate }
      })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('shopId', 'shopName')
        .populate('bookerId', 'name')
        .select('orderNumber totalAmount createdAt'),
      
      // Distributor stock summary
      Distributor.find({
        _id: { $in: distributorIds },
        companyId
      })
        .select('name code currentStockValue warehouseCapacity'),
      
      // Low stock products (below 10 units)
      Product.find({
        companyId,
        distributorId: { $in: distributorIds },
        currentStock: { $lt: 10 }
      })
        .select('name sku currentStock minimumStock unit')
        .sort('currentStock')
        .limit(10)
    ]);

    // Process top products
    const topProductsWithDetails = await Promise.all(
      topProducts.map(async (product) => {
        const productDetails = await Product.findById(product._id)
          .select('name sku');
        return {
          product: productDetails,
          quantity: product.totalQuantity,
          value: product.totalValue
        };
      })
    );

    // Get orders by day for chart
    const ordersByDay = await Order.aggregate([
      {
        $match: {
          companyId,
          distributorId: { $in: distributorIds },
          status: 'approved',
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          total: { $sum: '$totalAmount' }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        summary: {
          pendingOrders: pendingOrdersCount,
          approvedOrders: approvedOrdersCount,
          rejectedOrders: rejectedOrdersCount,
          totalOrders: approvedOrdersCount + rejectedOrdersCount + pendingOrdersCount,
          totalValue: totalOrdersValue[0]?.total || 0,
          averageOrderValue: totalOrdersValue[0]?.count > 0 ? 
            totalOrdersValue[0]?.total / totalOrdersValue[0]?.count : 0
        },
        distributors: distributorStock.map(dist => ({
          _id: dist._id,
          name: dist.name,
          code: dist.code,
          currentStock: dist.currentStockValue || 0,
          capacity: dist.warehouseCapacity || 0,
          utilization: dist.warehouseCapacity ? 
            Math.round((dist.currentStockValue || 0) / dist.warehouseCapacity * 100) : 0
        })),
        topProducts: topProductsWithDetails,
        recentOrders,
        lowStockProducts,
        chartData: {
          ordersByDay: ordersByDay.map(day => ({
            date: day._id,
            orders: day.count,
            sales: day.total
          }))
        },
        period: {
          start: startDate,
          end: endDate,
          label: period
        }
      }
    });
  } catch (error) {
    console.error('Get KPO dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching KPO dashboard'
    });
  }
};

/**
 * 📈 GET KPO STATS
 */
export const getKPOStats = async (req: Request, res: Response) => {
  try {
    const { companyId, user } = req;

    // Get KPO's assigned distributors
    const distributorIds = user.assignedDistributorIds || [];
    
    if (distributorIds.length === 0) {
      return res.status(200).json({
        success: true,
        data: getEmptyStats()
      });
    }

    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const firstDayOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const lastDayOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);

    const [
      todayStats,
      thisMonthStats,
      lastMonthStats,
      approvalRate,
      topBookers,
      productCategories
    ] = await Promise.all([
      // Today's stats
      getPeriodStats(companyId, distributorIds, 
        new Date(today.getFullYear(), today.getMonth(), today.getDate()),
        new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
      ),
      
      // This month stats
      getPeriodStats(companyId, distributorIds, firstDayOfMonth, today),
      
      // Last month stats
      getPeriodStats(companyId, distributorIds, firstDayOfLastMonth, lastDayOfLastMonth),
      
      // Approval rate
      Order.aggregate([
        {
          $match: {
            companyId,
            distributorId: { $in: distributorIds },
            createdAt: { $gte: firstDayOfMonth, $lte: today }
          }
        },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]),
      
      // Top bookers
      Order.aggregate([
        {
          $match: {
            companyId,
            distributorId: { $in: distributorIds },
            status: 'approved',
            createdAt: { $gte: firstDayOfMonth, $lte: today }
          }
        },
        {
          $group: {
            _id: '$bookerId',
            orderCount: { $sum: 1 },
            totalValue: { $sum: '$totalAmount' }
          }
        },
        { $sort: { orderCount: -1 } },
        { $limit: 5 }
      ]),
      
      // Product categories
      Order.aggregate([
        {
          $match: {
            companyId,
            distributorId: { $in: distributorIds },
            status: 'approved',
            createdAt: { $gte: firstDayOfMonth, $lte: today }
          }
        },
        { $unwind: '$items' },
        {
          $lookup: {
            from: 'products',
            localField: 'items.productId',
            foreignField: '_id',
            as: 'product'
          }
        },
        { $unwind: '$product' },
        {
          $group: {
            _id: '$product.category',
            totalQuantity: { $sum: '$items.quantity' },
            totalValue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
          }
        },
        { $sort: { totalValue: -1 } }
      ])
    ]);

    // Process top bookers
    const topBookersWithDetails = await Promise.all(
      topBookers.map(async (booker) => {
        const bookerDetails = await User.findById(booker._id)
          .select('name phone');
        return {
          booker: bookerDetails,
          orderCount: booker.orderCount,
          totalValue: booker.totalValue
        };
      })
    );

    // Calculate approval rate
    const approvedCount = approvalRate.find(item => item._id === 'approved')?.count || 0;
    const rejectedCount = approvalRate.find(item => item._id === 'rejected')?.count || 0;
    const totalProcessed = approvedCount + rejectedCount;
    const approvalRatePercent = totalProcessed > 0 ? (approvedCount / totalProcessed * 100) : 0;

    res.status(200).json({
      success: true,
      data: {
        today: todayStats,
        thisMonth: thisMonthStats,
        lastMonth: lastMonthStats,
        comparison: {
          orderGrowth: thisMonthStats.orders > 0 && lastMonthStats.orders > 0 ?
            ((thisMonthStats.orders - lastMonthStats.orders) / lastMonthStats.orders * 100) : 0,
          salesGrowth: thisMonthStats.sales > 0 && lastMonthStats.sales > 0 ?
            ((thisMonthStats.sales - lastMonthStats.sales) / lastMonthStats.sales * 100) : 0
        },
        performance: {
          approvalRate: Math.round(approvalRatePercent),
          averageProcessingTime: '2.5 hours', // This would need actual calculation
          efficiencyScore: 85 // This would need actual calculation
        },
        topBookers: topBookersWithDetails,
        productCategories: productCategories.map(cat => ({
          category: cat._id || 'Uncategorized',
          quantity: cat.totalQuantity,
          value: cat.totalValue
        }))
      }
    });
  } catch (error) {
    console.error('Get KPO stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching KPO stats'
    });
  }
};

// 🔧 HELPER FUNCTIONS

async function checkStockAvailability(items: any[], distributorId: any) {
  const unavailableItems = [];
  
  for (const item of items) {
    const product = await Product.findOne({
      _id: item.productId,
      distributorId
    });
    
    if (!product || product.currentStock < item.quantity) {
      unavailableItems.push({
        productId: item.productId,
        productName: product?.name || 'Unknown',
        requested: item.quantity,
        available: product?.currentStock || 0,
        shortfall: item.quantity - (product?.currentStock || 0)
      });
    }
  }
  
  return {
    allAvailable: unavailableItems.length === 0,
    unavailableItems
  };
}

async function reduceStock(items: any[], distributorId: any, userId: any, orderId: any) {
  for (const item of items) {
    await Product.findOneAndUpdate(
      {
        _id: item.productId,
        distributorId
      },
      {
        $inc: { currentStock: -item.quantity },
        $set: { lastUpdatedBy: userId, lastUpdatedAt: new Date() }
      }
    );
  }
}

async function createStockLogs(items: any[], distributorId: any, userId: any, orderId: any, type: 'in' | 'out') {
  const logPromises = items.map(async (item) => {
    const product = await Product.findById(item.productId);
    
    if (product) {
      const previousStock = product.currentStock;
      const newStock = type === 'out' ? previousStock - item.quantity : previousStock + item.quantity;
      
      return StockLog.create({
        companyId: product.companyId,
        productId: product._id,
        distributorId,
        transactionType: type,
        quantity: item.quantity,
        previousStock,
        newStock,
        referenceType: 'order',
        referenceId: orderId,
        performedBy: userId,
        reason: type === 'out' ? 'Order approved by KPO' : 'Stock replenishment'
      });
    }
  });
  
  await Promise.all(logPromises);
}

async function updateDistributorStock(distributorId: any, amount: number, operation: 'increase' | 'decrease') {
  const update = operation === 'increase' ? 
    { $inc: { currentStockValue: amount } } : 
    { $inc: { currentStockValue: -amount } };
    
  await Distributor.findByIdAndUpdate(distributorId, update);
}

async function getPeriodStats(companyId: string, distributorIds: string[], startDate: Date, endDate: Date) {
  const [orderStats, productStats] = await Promise.all([
    // Order stats
    Order.aggregate([
      {
        $match: {
          companyId,
          distributorId: { $in: distributorIds },
          status: 'approved',
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: null,
          orders: { $sum: 1 },
          sales: { $sum: '$totalAmount' },
          items: { $sum: { $size: '$items' } }
        }
      }
    ]),
    
    // Product stats
    Order.aggregate([
      {
        $match: {
          companyId,
          distributorId: { $in: distributorIds },
          status: 'approved',
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      { $unwind: '$items' },
      {
        $group: {
          _id: null,
          uniqueProducts: { $addToSet: '$items.productId' }
        }
      }
    ])
  ]);
  
  return {
    orders: orderStats[0]?.orders || 0,
    sales: orderStats[0]?.sales || 0,
    items: orderStats[0]?.items || 0,
    uniqueProducts: productStats[0]?.uniqueProducts?.length || 0,
    averageOrderValue: orderStats[0]?.orders > 0 ? orderStats[0]?.sales / orderStats[0]?.orders : 0
  };
}

function getEmptyDashboard() {
  return {
    summary: {
      pendingOrders: 0,
      approvedOrders: 0,
      rejectedOrders: 0,
      totalOrders: 0,
      totalValue: 0,
      averageOrderValue: 0
    },
    distributors: [],
    topProducts: [],
    recentOrders: [],
    lowStockProducts: [],
    chartData: {
      ordersByDay: []
    },
    period: {
      label: 'today'
    }
  };
}

function getEmptyStats() {
  return {
    today: { orders: 0, sales: 0, items: 0, uniqueProducts: 0, averageOrderValue: 0 },
    thisMonth: { orders: 0, sales: 0, items: 0, uniqueProducts: 0, averageOrderValue: 0 },
    lastMonth: { orders: 0, sales: 0, items: 0, uniqueProducts: 0, averageOrderValue: 0 },
    comparison: { orderGrowth: 0, salesGrowth: 0 },
    performance: { approvalRate: 0, averageProcessingTime: '0', efficiencyScore: 0 },
    topBookers: [],
    productCategories: []
  };
}

export default {
  getPendingOrdersForKPO,
  approveOrder,
  rejectOrder,
  bulkApproveOrders,
  getKPODashboard,
  getKPOStats
};