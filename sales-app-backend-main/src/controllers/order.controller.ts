import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.model';
import Shop from '../models/Shop.model';
import Product from '../models/Product.model';
import User from '../models/User.model';
import Distributor from '../models/Distributor.model';
import StockLog from '../models/StockLog.model';

/**
 * 📋 GET ALL ORDERS
 */
export const getAllOrders = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const {
      page = 1,
      limit = 20,
      status,
      orderStatus,
      distributorId,
      routeId,
      shopId,
      bookerId,
      fromDate,
      toDate,
      search,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    // Build query
    const query: any = { companyId };

    // Status filters
    if (status) query.status = status;
    if (orderStatus) query.orderStatus = orderStatus;
    if (distributorId) query.distributorId = distributorId;
    if (routeId) query.routeId = routeId;
    if (shopId) query.shopId = shopId;
    if (bookerId) query.bookerId = bookerId;
    
    // Date range
    if (fromDate || toDate) {
      query.createdAt = {};
      if (fromDate) query.createdAt.$gte = new Date(fromDate as string);
      if (toDate) query.createdAt.$lte = new Date(toDate as string);
    }
    
    // Search by order number or shop name
    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'shopDetails.shopName': { $regex: search, $options: 'i' } },
        { 'shopDetails.ownerName': { $regex: search, $options: 'i' } }
      ];
    }

    // Apply access scope filters
    const { filterByAccess } = await import('../middleware/accessControl.middleware');
    const accessFilter = filterByAccess(req, 'order');
    Object.assign(query, accessFilter);

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const orders = await Order.find(query)
      .populate('shopId', 'shopName ownerName phone address')
      .populate('bookerId', 'name phone')
      .populate('routeId', 'routeName routeCode')
      .populate('distributorId', 'name code')
      .populate('approvedBy', 'name')
      .populate('items.productId', 'name sku price unit')
      .sort({ [sortBy as string]: order === 'desc' ? -1 : 1 })
      .skip(skip)
      .limit(parseInt(limit as string))
      .select('-__v');

    const total = await Order.countDocuments(query);

    // Calculate totals
    const totals = orders.reduce((acc, order) => {
      acc.totalAmount += order.totalAmount || 0;
      acc.totalItems += order.items?.length || 0;
      acc.pendingCount += order.status === 'pending' ? 1 : 0;
      acc.approvedCount += order.status === 'approved' ? 1 : 0;
      acc.rejectedCount += order.status === 'rejected' ? 1 : 0;
      return acc;
    }, {
      totalAmount: 0,
      totalItems: 0,
      pendingCount: 0,
      approvedCount: 0,
      rejectedCount: 0
    });

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit as string)),
      currentPage: parseInt(page as string),
      summary: {
        ...totals,
        averageOrderValue: orders.length > 0 ? totals.totalAmount / orders.length : 0
      },
      data: orders
    });
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching orders'
    });
  }
};

/**
 * 📋 GET PENDING ORDERS
 */
export const getPendingOrders = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const {
      page = 1,
      limit = 20,
      distributorId,
      routeId
    } = req.query;

    // Build query for pending orders
    const query: any = { 
      companyId,
      status: 'pending',
      orderStatus: 'pending'
    };

    if (distributorId) query.distributorId = distributorId;
    if (routeId) query.routeId = routeId;

    // Apply access scope filters
    const { filterByAccess } = await import('../middleware/accessControl.middleware');
    const accessFilter = filterByAccess(req, 'order');
    Object.assign(query, accessFilter);

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const orders = await Order.find(query)
      .populate('shopId', 'shopName ownerName phone')
      .populate('bookerId', 'name phone')
      .populate('distributorId', 'name')
      .populate('items.productId', 'name sku price')
      .sort({ createdAt: 1 }) // Oldest first
      .skip(skip)
      .limit(parseInt(limit as string))
      .select('-__v');

    const total = await Order.countDocuments(query);

    // Calculate total pending value
    const totalPendingValue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      totalPendingValue,
      averagePendingTime: '2.5 hours', // Would need actual calculation
      data: orders
    });
  } catch (error) {
    console.error('Get pending orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching pending orders'
    });
  }
};

/**
 * 📋 GET ORDERS BY STATUS
 */
export const getOrdersByStatus = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const { status } = req.params;
    const { page = 1, limit = 20, fromDate, toDate } = req.query;

    // Validate status
    const validStatuses = ['pending', 'approved', 'rejected', 'dispatched', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Valid statuses: ${validStatuses.join(', ')}`
      });
    }

    // Build query
    const query: any = { companyId, status };
    
    // Date range
    if (fromDate || toDate) {
      query.createdAt = {};
      if (fromDate) query.createdAt.$gte = new Date(fromDate as string);
      if (toDate) query.createdAt.$lte = new Date(toDate as string);
    }

    // Apply access scope filters
    const { filterByAccess } = await import('../middleware/accessControl.middleware');
    const accessFilter = filterByAccess(req, 'order');
    Object.assign(query, accessFilter);

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const orders = await Order.find(query)
      .populate('shopId', 'shopName ownerName')
      .populate('bookerId', 'name')
      .populate('distributorId', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit as string))
      .select('-__v');

    const total = await Order.countDocuments(query);

    // Calculate total value
    const totalValue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

    res.status(200).json({
      success: true,
      status,
      count: orders.length,
      total,
      totalValue,
      averageOrderValue: orders.length > 0 ? totalValue / orders.length : 0,
      data: orders
    });
  } catch (error) {
    console.error('Get orders by status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching orders by status'
    });
  }
};

/**
 * 📋 GET ORDERS BY SHOP
 */
export const getOrdersByShop = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const { shopId } = req.params;
    const { page = 1, limit = 20, status, fromDate, toDate } = req.query;

    // Build query
    const query: any = { 
      companyId,
      shopId
    };

    if (status) query.status = status;
    
    // Date range
    if (fromDate || toDate) {
      query.createdAt = {};
      if (fromDate) query.createdAt.$gte = new Date(fromDate as string);
      if (toDate) query.createdAt.$lte = new Date(toDate as string);
    }

    // Apply access scope filters
    const { filterByAccess } = await import('../middleware/accessControl.middleware');
    const accessFilter = filterByAccess(req, 'order');
    Object.assign(query, accessFilter);

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const orders = await Order.find(query)
      .populate('bookerId', 'name phone')
      .populate('routeId', 'routeName')
      .populate('items.productId', 'name sku')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit as string))
      .select('-__v');

    const total = await Order.countDocuments(query);

    // Get shop details
    const shop = await Shop.findById(shopId)
      .select('shopName ownerName phone address totalOrders totalSpent lastOrderDate');

    // Calculate shop stats
    const shopStats = orders.reduce((acc, order) => {
      acc.totalOrders += 1;
      acc.totalAmount += order.totalAmount || 0;
      acc.pendingAmount += order.status === 'pending' ? (order.totalAmount || 0) : 0;
      acc.approvedAmount += order.status === 'approved' ? (order.totalAmount || 0) : 0;
      return acc;
    }, {
      totalOrders: 0,
      totalAmount: 0,
      pendingAmount: 0,
      approvedAmount: 0,
      averageOrderValue: 0
    });

    shopStats.averageOrderValue = shopStats.totalOrders > 0 ? 
      shopStats.totalAmount / shopStats.totalOrders : 0;

    res.status(200).json({
      success: true,
      shop,
      stats: shopStats,
      count: orders.length,
      total,
      data: orders
    });
  } catch (error) {
    console.error('Get orders by shop error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching orders by shop'
    });
  }
};

/**
 * 📋 GET ORDERS BY BOOKER
 */
export const getOrdersByBooker = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const { bookerId } = req.params;
    const { page = 1, limit = 20, status, fromDate, toDate } = req.query;

    // Build query
    const query: any = { 
      companyId,
      bookerId
    };

    if (status) query.status = status;
    
    // Date range
    if (fromDate || toDate) {
      query.createdAt = {};
      if (fromDate) query.createdAt.$gte = new Date(fromDate as string);
      if (toDate) query.createdAt.$lte = new Date(toDate as string);
    }

    // Apply access scope filters
    const { filterByAccess } = await import('../middleware/accessControl.middleware');
    const accessFilter = filterByAccess(req, 'order');
    Object.assign(query, accessFilter);

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const orders = await Order.find(query)
      .populate('shopId', 'shopName ownerName')
      .populate('routeId', 'routeName')
      .populate('items.productId', 'name sku')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit as string))
      .select('-__v');

    const total = await Order.countDocuments(query);

    // Get booker details
    const booker = await User.findById(bookerId)
      .select('name phone email assignedRouteIds');

    // Calculate booker stats
    const bookerStats = orders.reduce((acc, order) => {
      acc.totalOrders += 1;
      acc.totalAmount += order.totalAmount || 0;
      acc.pendingOrders += order.status === 'pending' ? 1 : 0;
      acc.approvedOrders += order.status === 'approved' ? 1 : 0;
      acc.rejectedOrders += order.status === 'rejected' ? 1 : 0;
      acc.totalItems += order.items?.length || 0;
      return acc;
    }, {
      totalOrders: 0,
      totalAmount: 0,
      pendingOrders: 0,
      approvedOrders: 0,
      rejectedOrders: 0,
      totalItems: 0,
      approvalRate: 0,
      averageOrderValue: 0
    });

    const processedOrders = bookerStats.approvedOrders + bookerStats.rejectedOrders;
    bookerStats.approvalRate = processedOrders > 0 ? 
      (bookerStats.approvedOrders / processedOrders * 100) : 0;
    bookerStats.averageOrderValue = bookerStats.totalOrders > 0 ? 
      bookerStats.totalAmount / bookerStats.totalOrders : 0;

    res.status(200).json({
      success: true,
      booker,
      stats: bookerStats,
      count: orders.length,
      total,
      data: orders
    });
  } catch (error) {
    console.error('Get orders by booker error:', error);
    res.status(500.json({
      success: false,
      message: 'Server error fetching orders by booker'
    });
  }
};

/**
 * 📄 GET ORDER BY ID
 */
export const getOrderById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    const order = await Order.findOne({ _id: id, companyId })
      .populate('shopId', 'shopName ownerName phone address location')
      .populate('bookerId', 'name phone email')
      .populate('routeId', 'routeName routeCode')
      .populate('distributorId', 'name code city address contactPerson phone')
      .populate('approvedBy', 'name email')
      .populate('rejectedBy', 'name email')
      .populate('deliveredBy', 'name email')
      .populate('items.productId', 'name sku price unit category')
      .select('-__v');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Get order history (status changes, stock logs, etc.)
    const stockLogs = await StockLog.find({
      referenceType: 'order',
      referenceId: order._id
    })
      .populate('performedBy', 'name')
      .sort({ createdAt: -1 });

    // Get similar orders from same shop
    const similarOrders = await Order.find({
      companyId,
      shopId: order.shopId,
      _id: { $ne: order._id }
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('orderNumber totalAmount status createdAt');

    res.status(200).json({
      success: true,
      data: {
        order,
        history: {
          stockLogs,
          statusTimeline: getStatusTimeline(order)
        },
        related: {
          similarOrders
        }
      }
    });
  } catch (error) {
    console.error('Get order by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching order'
    });
  }
};

/**
 * ➕ CREATE ORDER (Booker/TSE)
 */
export const createOrder = async (req: Request, res: Response) => {
  try {
    const { companyId, user } = req;
    const orderData = req.body;

    // Validation
    if (!orderData.shopId || !orderData.routeId || !orderData.items || orderData.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Shop ID, route ID, and at least one item are required'
      });
    }

    // Check if shop exists and belongs to the route
    const shop = await Shop.findOne({
      _id: orderData.shopId,
      companyId,
      routeId: orderData.routeId,
      status: 'active'
    });

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: 'Shop not found or not in the specified route'
      });
    }

    // Get route and distributor info
    const route = await Route.findById(orderData.routeId)
      .populate('distributorId', '_id');
    
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Validate booker has access to this route
    if (!user.assignedRouteIds?.includes(orderData.routeId)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You cannot create orders for this route.'
      });
    }

    // Get product details and validate
    const itemsWithDetails = await validateAndGetItems(
      orderData.items, 
      route.distributorId?._id, 
      companyId
    );

    // Calculate totals
    const { totalAmount, totalItems, items } = calculateOrderTotals(itemsWithDetails);

    // Generate order number
    const orderNumber = await generateOrderNumber(companyId);

    // Create order
    const order = await Order.create({
      companyId,
      orderNumber,
      shopId: orderData.shopId,
      routeId: orderData.routeId,
      distributorId: route.distributorId?._id,
      bookerId: user.id,
      items,
      totalAmount,
      totalItems,
      status: 'pending',
      orderStatus: 'pending',
      paymentStatus: 'pending',
      deliveryStatus: 'pending',
      shopDetails: {
        shopName: shop.shopName,
        ownerName: shop.ownerName,
        phone: shop.phone,
        address: shop.address
      },
      notes: orderData.notes,
      deliveryInstructions: orderData.deliveryInstructions,
      expectedDeliveryDate: orderData.expectedDeliveryDate || 
        new Date(Date.now() + 24 * 60 * 60 * 1000) // Tomorrow
    });

    // Update shop stats
    shop.totalOrders += 1;
    shop.lastOrderDate = new Date();
    await shop.save();

    // Update booker stats
    await User.findByIdAndUpdate(user.id, {
      $inc: { 'stats.totalOrders': 1 }
    });

    // Populate and return order
    const populatedOrder = await Order.findById(order._id)
      .populate('shopId', 'shopName ownerName')
      .populate('routeId', 'routeName')
      .populate('distributorId', 'name')
      .populate('items.productId', 'name sku price')
      .select('-__v');

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: populatedOrder
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating order'
    });
  }
};

/**
 * ✏️ UPDATE ORDER
 */
export const updateOrder = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId, user } = req;
    const updates = req.body;

    // Find order
    const order = await Order.findOne({ 
      _id: id, 
      companyId,
      status: 'pending' // Only pending orders can be updated
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Pending order not found'
      });
    }

    // Check permissions
    // Booker can only update their own orders
    if (user.role === 'tse' && order.bookerId.toString() !== user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own orders'
      });
    }

    // Only allow certain fields to be updated
    const allowedUpdates = ['items', 'notes', 'deliveryInstructions', 'expectedDeliveryDate'];
    const filteredUpdates: any = {};
    
    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key)) {
        filteredUpdates[key] = updates[key];
      }
    });

    // If items are being updated, recalculate totals
    if (filteredUpdates.items) {
      const route = await Route.findById(order.routeId)
        .populate('distributorId', '_id');
      
      const itemsWithDetails = await validateAndGetItems(
        filteredUpdates.items, 
        route?.distributorId?._id, 
        companyId
      );
      
      const { totalAmount, totalItems, items } = calculateOrderTotals(itemsWithDetails);
      
      filteredUpdates.items = items;
      filteredUpdates.totalAmount = totalAmount;
      filteredUpdates.totalItems = totalItems;
    }

    // Update order
    Object.assign(order, filteredUpdates);
    await order.save();

    // Populate and return updated order
    const updatedOrder = await Order.findById(id)
      .populate('shopId', 'shopName ownerName')
      .populate('items.productId', 'name sku price')
      .select('-__v');

    res.status(200).json({
      success: true,
      message: 'Order updated successfully',
      data: updatedOrder
    });
  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating order'
    });
  }
};

/**
 * ❌ CANCEL ORDER
 */
export const cancelOrder = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId, user } = req;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'Cancellation reason is required'
      });
    }

    // Find order
    const order = await Order.findOne({ 
      _id: id, 
      companyId,
      status: { $in: ['pending', 'approved'] } // Only pending or approved orders can be cancelled
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or cannot be cancelled'
      });
    }

    // Check permissions
    if (user.role === 'tse' && order.bookerId.toString() !== user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only cancel your own orders'
      });
    }

    // If order was approved, restore stock
    if (order.status === 'approved') {
      await restoreStock(order.items, order.distributorId, user.id, order._id);
    }

    // Update order
    order.status = 'cancelled';
    order.orderStatus = 'cancelled';
    order.cancelledBy = user.id;
    order.cancelledAt = new Date();
    order.cancellationReason = reason;
    
    await order.save();

    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully',
      data: {
        _id: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        cancellationReason: reason,
        cancelledAt: order.cancelledAt
      }
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error cancelling order'
    });
  }
};

/**
 * 📊 GET ORDER STATS
 */
export const getOrderStats = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const { period = 'month', distributorId, routeId, bookerId } = req.query;

    // Calculate date range
    const { startDate, endDate } = getDateRange(period as string);

    // Build match query
    const matchQuery: any = { 
      companyId,
      createdAt: { $gte: startDate, $lte: endDate }
    };

    if (distributorId) matchQuery.distributorId = distributorId;
    if (routeId) matchQuery.routeId = routeId;
    if (bookerId) matchQuery.bookerId = bookerId;

    // Apply access scope filters
    const { filterByAccess } = await import('../middleware/accessControl.middleware');
    const accessFilter = filterByAccess(req, 'order');
    Object.assign(matchQuery, accessFilter);

    // Get overall stats
    const overallStats = await Order.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalAmount: { $sum: '$totalAmount' },
          totalItems: { $sum: '$totalItems' },
          pendingOrders: { 
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
          approvedOrders: { 
            $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] }
          },
          rejectedOrders: { 
            $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] }
          },
          deliveredOrders: { 
            $sum: { $cond: [{ $eq: ['$orderStatus', 'delivered'] }, 1, 0] }
          }
        }
      }
    ]);

    // Get daily trends
    const dailyTrends = await Order.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          orders: { $sum: 1 },
          amount: { $sum: '$totalAmount' },
          items: { $sum: '$totalItems' }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    // Get top shops
    const topShops = await Order.aggregate([
      { $match: { ...matchQuery, status: 'approved' } },
      {
        $group: {
          _id: '$shopId',
          orders: { $sum: 1 },
          amount: { $sum: '$totalAmount' }
        }
      },
      { $sort: { amount: -1 } },
      { $limit: 10 }
    ]);

    // Get top products
    const topProducts = await Order.aggregate([
      { $match: { ...matchQuery, status: 'approved' } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          quantity: { $sum: '$items.quantity' },
          amount: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
        }
      },
      { $sort: { quantity: -1 } },
      { $limit: 10 }
    ]);

    // Get status distribution
    const statusDistribution = await Order.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          amount: { $sum: '$totalAmount' }
        }
      }
    ]);

    // Get booker performance
    const bookerPerformance = await Order.aggregate([
      { $match: { ...matchQuery, bookerId: { $exists: true } } },
      {
        $group: {
          _id: '$bookerId',
          totalOrders: { $sum: 1 },
          approvedOrders: { 
            $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] }
          },
          totalAmount: { $sum: '$totalAmount' }
        }
      },
      { $sort: { totalOrders: -1 } },
      { $limit: 10 }
    ]);

    // Populate shop and product names
    const topShopsWithNames = await Promise.all(
      topShops.map(async (shop) => {
        const shopDetails = await Shop.findById(shop._id)
          .select('shopName ownerName');
        return {
          shop: shopDetails,
          orders: shop.orders,
          amount: shop.amount
        };
      })
    );

    const topProductsWithNames = await Promise.all(
      topProducts.map(async (product) => {
        const productDetails = await Product.findById(product._id)
          .select('name sku');
        return {
          product: productDetails,
          quantity: product.quantity,
          amount: product.amount
        };
      })
    );

    const bookerPerformanceWithNames = await Promise.all(
      bookerPerformance.map(async (booker) => {
        const bookerDetails = await User.findById(booker._id)
          .select('name phone');
        return {
          booker: bookerDetails,
          totalOrders: booker.totalOrders,
          approvedOrders: booker.approvedOrders,
          totalAmount: booker.totalAmount,
          approvalRate: booker.totalOrders > 0 ? 
            (booker.approvedOrders / booker.totalOrders * 100) : 0
        };
      })
    );

    const stats = overallStats[0] || {
      totalOrders: 0,
      totalAmount: 0,
      totalItems: 0,
      pendingOrders: 0,
      approvedOrders: 0,
      rejectedOrders: 0,
      deliveredOrders: 0
    };

    res.status(200).json({
      success: true,
      data: {
        period: {
          start: startDate,
          end: endDate,
          label: period
        },
        summary: {
          ...stats,
          averageOrderValue: stats.totalOrders > 0 ? stats.totalAmount / stats.totalOrders : 0,
          conversionRate: stats.totalOrders > 0 ? 
            (stats.approvedOrders / stats.totalOrders * 100) : 0
        },
        trends: {
          daily: dailyTrends.map(day => ({
            date: day._id,
            orders: day.orders,
            amount: day.amount,
            items: day.items
          }))
        },
        distribution: {
          status: statusDistribution.map(item => ({
            status: item._id,
            count: item.count,
            amount: item.amount,
            percentage: stats.totalOrders > 0 ? (item.count / stats.totalOrders * 100) : 0
          }))
        },
        topPerformers: {
          shops: topShopsWithNames,
          products: topProductsWithNames,
          bookers: bookerPerformanceWithNames
        }
      }
    });
  } catch (error) {
    console.error('Get order stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching order stats'
    });
  }
};

// 🔧 HELPER FUNCTIONS

async function validateAndGetItems(items: any[], distributorId: any, companyId: string) {
  const validatedItems = [];
  
  for (const item of items) {
    if (!item.productId || !item.quantity || item.quantity <= 0) {
      throw new Error(`Invalid item: productId and quantity > 0 are required`);
    }

    // Get product details
    const product = await Product.findOne({
      _id: item.productId,
      distributorId,
      companyId,
      status: 'active'
    });

    if (!product) {
      throw new Error(`Product ${item.productId} not found or inactive`);
    }

    // Check minimum order quantity
    if (product.minimumOrderQuantity && item.quantity < product.minimumOrderQuantity) {
      throw new Error(`Product ${product.name} minimum order quantity is ${product.minimumOrderQuantity}`);
    }

    validatedItems.push({
      productId: product._id,
      name: product.name,
      sku: product.sku,
      quantity: item.quantity,
      price: item.price || product.sellingPrice || product.price,
      unit: product.unit,
      total: (item.quantity * (item.price || product.sellingPrice || product.price))
    });
  }
  
  return validatedItems;
}

function calculateOrderTotals(items: any[]) {
  let totalAmount = 0;
  let totalItems = 0;
  
  const processedItems = items.map(item => {
    totalAmount += item.total;
    totalItems += item.quantity;
    
    return {
      productId: item.productId,
      quantity: item.quantity,
      price: item.price,
      unit: item.unit,
      total: item.total
    };
  });
  
  return {
    totalAmount,
    totalItems,
    items: processedItems
  };
}

async function generateOrderNumber(companyId: string): Promise<string> {
  const today = new Date();
  const year = today.getFullYear().toString().slice(-2);
  const month = (today.getMonth() + 1).toString().padStart(2, '0');
  const day = today.getDate().toString().padStart(2, '0');
  
  // Count today's orders
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  
  const todaysOrderCount = await Order.countDocuments({
    companyId,
    createdAt: { $gte: startOfDay, $lt: endOfDay }
  });
  
  const sequence = (todaysOrderCount + 1).toString().padStart(4, '0');
  
  return `ORD${year}${month}${day}${sequence}`;
}

function getStatusTimeline(order: any) {
  const timeline = [];
  
  if (order.createdAt) {
    timeline.push({
      status: 'created',
      date: order.createdAt,
      by: 'system'
    });
  }
  
  if (order.approvedAt) {
    timeline.push({
      status: 'approved',
      date: order.approvedAt,
      by: order.approvedBy
    });
  }
  
  if (order.rejectedAt) {
    timeline.push({
      status: 'rejected',
      date: order.rejectedAt,
      by: order.rejectedBy
    });
  }
  
  if (order.dispatchedAt) {
    timeline.push({
      status: 'dispatched',
      date: order.dispatchedAt,
      by: order.dispatchedBy
    });
  }
  
  if (order.deliveredAt) {
    timeline.push({
      status: 'delivered',
      date: order.deliveredAt,
      by: order.deliveredBy
    });
  }
  
  if (order.cancelledAt) {
    timeline.push({
      status: 'cancelled',
      date: order.cancelledAt,
      by: order.cancelledBy
    });
  }
  
  return timeline.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

async function restoreStock(items: any[], distributorId: any, userId: any, orderId: any) {
  for (const item of items) {
    await Product.findOneAndUpdate(
      {
        _id: item.productId,
        distributorId
      },
      {
        $inc: { currentStock: item.quantity },
        $set: { lastUpdatedBy: userId, lastUpdatedAt: new Date() }
      }
    );
  }
  
  // Create stock logs for restoration
  await createStockLogs(items, distributorId, userId, orderId, 'in');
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
        reason: type === 'out' ? 'Order approved' : 'Order cancelled - stock restored'
      });
    }
  });
  
  await Promise.all(logPromises);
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
  getAllOrders,
  getPendingOrders,
  getOrdersByStatus,
  getOrdersByShop,
  getOrdersByBooker,
  getOrderById,
  createOrder,
  updateOrder,
  cancelOrder,
  getOrderStats
};