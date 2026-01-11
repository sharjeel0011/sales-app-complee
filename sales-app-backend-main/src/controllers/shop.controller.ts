import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Shop from '../models/Shop.model';
import Route from '../models/Route.model';
import User from '../models/User.model';
import Order from '../models/Order.model';
import Payment from '../models/Payment.model';
import Distributor from '../models/Distributor.model';

/**
 * 🏪 GET ALL SHOPS
 */
export const getAllShops = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const {
      page = 1,
      limit = 20,
      status,
      routeId,
      distributorId,
      city,
      area,
      search,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    // Build query
    const query: any = { companyId };

    // Status filters
    if (status) query.status = status;
    if (routeId) query.routeId = routeId;
    if (city) query.city = city;
    if (area) query.area = area;
    
    // Distributor filter (via route)
    if (distributorId) {
      const routes = await Route.find({ 
        companyId, 
        distributorId 
      }).select('_id');
      
      const routeIds = routes.map(r => r._id);
      query.routeId = { $in: routeIds };
    }
    
    // Search
    if (search) {
      query.$or = [
        { shopName: { $regex: search, $options: 'i' } },
        { ownerName: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } }
      ];
    }

    // Apply access scope filters
    const { filterByAccess } = await import('../middleware/accessControl.middleware');
    const accessFilter = filterByAccess(req, 'shop');
    Object.assign(query, accessFilter);

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const shops = await Shop.find(query)
      .populate('routeId', 'routeName routeCode city area')
      .populate('approvedBy', 'name email')
      .populate('createdBy', 'name')
      .sort({ [sortBy as string]: order === 'desc' ? -1 : 1 })
      .skip(skip)
      .limit(parseInt(limit as string))
      .select('-__v');

    const total = await Shop.countDocuments(query);

    // Calculate summary
    const summary = shops.reduce((acc, shop) => {
      acc.totalShops += 1;
      acc.totalOrders += shop.totalOrders || 0;
      acc.totalSpent += shop.totalSpent || 0;
      acc.activeShops += shop.status === 'active' ? 1 : 0;
      acc.pendingShops += shop.status === 'pending' ? 1 : 0;
      acc.inactiveShops += shop.status === 'inactive' ? 1 : 0;
      return acc;
    }, {
      totalShops: 0,
      totalOrders: 0,
      totalSpent: 0,
      activeShops: 0,
      pendingShops: 0,
      inactiveShops: 0,
      averageOrdersPerShop: 0,
      averageSpentPerShop: 0
    });

    summary.averageOrdersPerShop = summary.totalShops > 0 ? 
      summary.totalOrders / summary.totalShops : 0;
    summary.averageSpentPerShop = summary.activeShops > 0 ? 
      summary.totalSpent / summary.activeShops : 0;

    res.status(200).json({
      success: true,
      count: shops.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit as string)),
      currentPage: parseInt(page as string),
      summary,
      data: shops
    });
  } catch (error) {
    console.error('Get all shops error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching shops'
    });
  }
};

/**
 * 🏪 GET PENDING SHOPS (For approval)
 */
export const getPendingShops = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const { page = 1, limit = 20 } = req.query;

    // Build query
    const query: any = { 
      companyId,
      status: 'pending'
    };

    // Apply access scope filters
    const { filterByAccess } = await import('../middleware/accessControl.middleware');
    const accessFilter = filterByAccess(req, 'shop');
    Object.assign(query, accessFilter);

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const shops = await Shop.find(query)
      .populate('routeId', 'routeName routeCode')
      .populate('createdBy', 'name phone')
      .sort({ createdAt: 1 }) // Oldest first
      .skip(skip)
      .limit(parseInt(limit as string))
      .select('-__v');

    const total = await Shop.countDocuments(query);

    // Get route options for assignment
    const routeQuery: any = { companyId, status: 'active' };
    const { filterByAccess: filterRoutes } = await import('../middleware/accessControl.middleware');
    const routeAccessFilter = filterRoutes(req, 'route');
    Object.assign(routeQuery, routeAccessFilter);

    const availableRoutes = await Route.find(routeQuery)
      .select('routeName routeCode city area distributorId')
      .populate('distributorId', 'name');

    // Get available bookers for assignment
    const availableBookers = await User.find({
      companyId,
      role: 'tse',
      status: 'active'
    })
      .select('name phone email assignedRouteIds')
      .populate('assignedRouteIds', 'routeName');

    res.status(200).json({
      success: true,
      count: shops.length,
      total,
      data: shops,
      assignmentOptions: {
        routes: availableRoutes,
        bookers: availableBookers
      }
    });
  } catch (error) {
    console.error('Get pending shops error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching pending shops'
    });
  }
};

/**
 * 🏪 GET SHOPS BY STATUS
 */
export const getShopsByStatus = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const { status } = req.params;
    const { page = 1, limit = 20, routeId } = req.query;

    // Validate status
    const validStatuses = ['pending', 'active', 'inactive', 'suspended'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Valid statuses: ${validStatuses.join(', ')}`
      });
    }

    // Build query
    const query: any = { 
      companyId,
      status
    };

    if (routeId) query.routeId = routeId;

    // Apply access scope filters
    const { filterByAccess } = await import('../middleware/accessControl.middleware');
    const accessFilter = filterByAccess(req, 'shop');
    Object.assign(query, accessFilter);

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const shops = await Shop.find(query)
      .populate('routeId', 'routeName routeCode')
      .populate('createdBy', 'name')
      .sort({ shopName: 1 })
      .skip(skip)
      .limit(parseInt(limit as string))
      .select('-__v');

    const total = await Shop.countDocuments(query);

    res.status(200).json({
      success: true,
      status,
      count: shops.length,
      total,
      data: shops
    });
  } catch (error) {
    console.error('Get shops by status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching shops by status'
    });
  }
};

/**
 * 🏪 GET SHOPS BY ROUTE
 */
export const getShopsByRoute = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const { routeId } = req.params;
    const { status = 'active', page = 1, limit = 20 } = req.query;

    // Check if route exists and belongs to company
    const route = await Route.findOne({ _id: routeId, companyId });
    
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Build query
    const query: any = { 
      companyId,
      routeId,
      status
    };

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const shops = await Shop.find(query)
      .select('shopName ownerName phone address location totalOrders totalSpent lastOrderDate')
      .sort({ shopName: 1 })
      .skip(skip)
      .limit(parseInt(limit as string));

    const total = await Shop.countDocuments(query);

    // Calculate route stats
    const routeStats = shops.reduce((acc, shop) => {
      acc.totalShops += 1;
      acc.totalOrders += shop.totalOrders || 0;
      acc.totalSpent += shop.totalSpent || 0;
      return acc;
    }, {
      totalShops: 0,
      totalOrders: 0,
      totalSpent: 0,
      averageOrdersPerShop: 0,
      averageSpentPerShop: 0
    });

    routeStats.averageOrdersPerShop = routeStats.totalShops > 0 ? 
      routeStats.totalOrders / routeStats.totalShops : 0;
    routeStats.averageSpentPerShop = routeStats.totalShops > 0 ? 
      routeStats.totalSpent / routeStats.totalShops : 0;

    res.status(200).json({
      success: true,
      route: {
        _id: route._id,
        routeName: route.routeName,
        routeCode: route.routeCode,
        city: route.city,
        area: route.area
      },
      stats: routeStats,
      count: shops.length,
      total,
      data: shops
    });
  } catch (error) {
    console.error('Get shops by route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching shops by route'
    });
  }
};

/**
 * 🏪 GET SHOP BY ID
 */
export const getShopById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    const shop = await Shop.findOne({ _id: id, companyId })
      .populate('routeId', 'routeName routeCode city area')
      .populate('approvedBy', 'name email')
      .populate('createdBy', 'name phone')
      .populate('lastVisitedBy', 'name')
      .select('-__v');

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: 'Shop not found'
      });
    }

    // Get shop stats
    const stats = await getShopStats(id);
    
    // Get recent orders
    const recentOrders = await Order.find({ 
      companyId, 
      shopId: id 
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('bookerId', 'name phone')
      .select('orderNumber totalAmount status paymentStatus createdAt');

    // Get recent payments
    const recentPayments = await Payment.find({ 
      companyId, 
      shopId: id 
    })
      .sort({ paymentDate: -1 })
      .limit(10)
      .populate('collectedBy', 'name')
      .select('receiptNumber amount paymentMethod status paymentDate');

    // Get assigned booker (if any via route)
    let assignedBooker = null;
    if (shop.routeId) {
      const route = await Route.findById(shop.routeId)
        .populate('assignedBookerId', 'name phone email');
      
      if (route?.assignedBookerId) {
        assignedBooker = route.assignedBookerId;
      }
    }

    res.status(200).json({
      success: true,
      data: {
        shop,
        stats,
        assignedBooker,
        recentActivity: {
          orders: recentOrders,
          payments: recentPayments
        }
      }
    });
  } catch (error) {
    console.error('Get shop by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching shop'
    });
  }
};

/**
 * ➕ CREATE SHOP (Booker/TSE)
 */
export const createShop = async (req: Request, res: Response) => {
  try {
    const { companyId, user } = req;
    const shopData = req.body;

    // Validation
    if (!shopData.shopName || !shopData.ownerName || !shopData.phone) {
      return res.status(400).json({
        success: false,
        message: 'Shop name, owner name, and phone are required'
      });
    }

    // Check if phone already exists
    const existingShop = await Shop.findOne({
      companyId,
      phone: shopData.phone
    });

    if (existingShop) {
      return res.status(400).json({
        success: false,
        message: 'Shop with this phone number already exists'
      });
    }

    // Set default status based on user role
    // Bookers create pending shops, managers/admins can create active shops
    let status = 'pending';
    if (user.role === 'company_admin' || user.role === 'manager') {
      status = shopData.status || 'active';
    }

    // Generate shop code
    const shopCode = `SHOP${Date.now().toString().slice(-8)}`;

    // Create shop
    const shop = await Shop.create({
      ...shopData,
      companyId,
      shopCode,
      createdBy: user.id,
      status,
      totalOrders: 0,
      totalSpent: 0
    });

    // If created by admin/manager with active status, auto-approve
    if (status === 'active' && (user.role === 'company_admin' || user.role === 'manager')) {
      shop.approvedBy = user.id;
      shop.approvedAt = new Date();
      await shop.save();
    }

    // Populate and send response
    const populatedShop = await Shop.findById(shop._id)
      .populate('createdBy', 'name')
      .select('-__v');

    res.status(201).json({
      success: true,
      message: `Shop created successfully${status === 'pending' ? ' (Pending approval)' : ''}`,
      data: populatedShop
    });
  } catch (error) {
    console.error('Create shop error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating shop'
    });
  }
};

/**
 * ✏️ UPDATE SHOP
 */
export const updateShop = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId, user } = req;
    const updates = req.body;

    // Find shop
    const shop = await Shop.findOne({ _id: id, companyId });
    
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: 'Shop not found'
      });
    }

    // Check permissions
    // Bookers can only update their own pending shops
    if (user.role === 'tse' && shop.createdBy.toString() !== user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only update shops you created'
      });
    }

    // Prevent changing phone if already used
    if (updates.phone && updates.phone !== shop.phone) {
      const existingPhone = await Shop.findOne({
        companyId,
        phone: updates.phone,
        _id: { $ne: id }
      });

      if (existingPhone) {
        return res.status(400).json({
          success: false,
          message: 'Phone number already exists'
        });
      }
    }

    // Remove non-updatable fields
    delete updates._id;
    delete updates.companyId;
    delete updates.shopCode;
    delete updates.createdAt;
    delete updates.updatedAt;
    delete updates.totalOrders;
    delete updates.totalSpent;
    delete updates.lastOrderDate;

    // Update shop
    Object.assign(shop, updates);
    await shop.save();

    // Populate and send response
    const updatedShop = await Shop.findById(id)
      .populate('routeId', 'routeName')
      .populate('createdBy', 'name')
      .select('-__v');

    res.status(200).json({
      success: true,
      message: 'Shop updated successfully',
      data: updatedShop
    });
  } catch (error) {
    console.error('Update shop error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating shop'
    });
  }
};

/**
 * 🗑️ DELETE SHOP
 */
export const deleteShop = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    // Check if shop exists
    const shop = await Shop.findOne({ _id: id, companyId });
    
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: 'Shop not found'
      });
    }

    // Check if shop has orders
    const orderCount = await Order.countDocuments({ shopId: id });
    if (orderCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete shop with ${orderCount} orders. Deactivate instead.`
      });
    }

    // Soft delete
    shop.status = 'inactive';
    await shop.save();

    // If shop was assigned to a route, update route shops count
    if (shop.routeId) {
      const shopsCount = await Shop.countDocuments({ 
        routeId: shop.routeId,
        status: 'active'
      });
      
      await Route.findByIdAndUpdate(
        shop.routeId,
        { $set: { shopsCount } }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Shop deactivated successfully'
    });
  } catch (error) {
    console.error('Delete shop error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting shop'
    });
  }
};

/**
 * ✅ APPROVE SHOP (Manager/Admin)
 */
export const approveShop = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId, user } = req;
    const { routeId, assignToBookerId } = req.body;

    // Find shop
    const shop = await Shop.findOne({ 
      _id: id, 
      companyId,
      status: 'pending'
    });

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: 'Pending shop not found'
      });
    }

    // Check if route exists and belongs to company
    let route = null;
    if (routeId) {
      route = await Route.findOne({ _id: routeId, companyId });
      
      if (!route) {
        return res.status(404).json({
          success: false,
          message: 'Route not found'
        });
      }
    }

    // Check if booker exists and is active
    let booker = null;
    if (assignToBookerId) {
      booker = await User.findOne({ 
        _id: assignToBookerId, 
        companyId, 
        role: 'tse',
        status: 'active'
      });
      
      if (!booker) {
        return res.status(404).json({
          success: false,
          message: 'Active booker not found'
        });
      }
    }

    // Update shop
    shop.status = 'active';
    shop.approvedBy = user.id;
    shop.approvedAt = new Date();
    
    if (routeId) {
      shop.routeId = routeId;
      
      // Update route shops count
      const shopsCount = await Shop.countDocuments({ 
        routeId,
        status: 'active'
      });
      
      if (route) {
        route.shopsCount = shopsCount;
        await route.save();
      }
    }

    await shop.save();

    // Assign shop to booker if specified
    if (assignToBookerId && booker && routeId) {
      // Add route to booker's assigned routes if not already
      if (!booker.assignedRouteIds.includes(routeId)) {
        booker.assignedRouteIds.push(routeId);
        await booker.save();
      }

      // Update route with assigned booker
      if (route) {
        route.assignedBookerId = assignToBookerId;
        await route.save();
      }
    }

    // Populate and send response
    const updatedShop = await Shop.findById(id)
      .populate('routeId', 'routeName routeCode')
      .populate('approvedBy', 'name')
      .select('-__v');

    res.status(200).json({
      success: true,
      message: 'Shop approved successfully',
      data: updatedShop
    });
  } catch (error) {
    console.error('Approve shop error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error approving shop'
    });
  }
};

/**
 * ❌ REJECT SHOP
 */
export const rejectShop = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId, user } = req;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'Rejection reason is required'
      });
    }

    // Find shop
    const shop = await Shop.findOne({ 
      _id: id, 
      companyId,
      status: 'pending'
    });

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: 'Pending shop not found'
      });
    }

    // Update shop
    shop.status = 'inactive';
    shop.rejectionReason = reason;
    shop.rejectedBy = user.id;
    shop.rejectedAt = new Date();
    
    await shop.save();

    // Notify creator (booker) - you can add notification logic here
    // Example: sendNotification(shop.createdBy, 'shop_rejected', { shopId: id, reason });

    res.status(200).json({
      success: true,
      message: 'Shop rejected successfully',
      data: {
        _id: shop._id,
        shopName: shop.shopName,
        status: shop.status,
        rejectionReason: reason,
        rejectedAt: shop.rejectedAt
      }
    });
  } catch (error) {
    console.error('Reject shop error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error rejecting shop'
    });
  }
};

/**
 * 📊 GET SHOP STATS
 */
export const getShopStats = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;
    const { period = 'month' } = req.query;

    const stats = await getShopStatsData(id, period as string);

    if (!stats) {
      return res.status(404).json({
        success: false,
        message: 'Shop not found'
      });
    }

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get shop stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching shop stats'
    });
  }
};

/**
 * 📋 GET SHOP ORDER HISTORY
 */
export const getShopOrderHistory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;
    const {
      page = 1,
      limit = 20,
      status,
      fromDate,
      toDate,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    // Build query
    const query: any = { 
      companyId,
      shopId: id
    };

    if (status) query.status = status;
    
    // Date range
    if (fromDate || toDate) {
      query.createdAt = {};
      if (fromDate) query.createdAt.$gte = new Date(fromDate as string);
      if (toDate) query.createdAt.$lte = new Date(toDate as string);
    }

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const orders = await Order.find(query)
      .populate('bookerId', 'name phone')
      .populate('approvedBy', 'name')
      .populate('items.productId', 'name sku')
      .sort({ [sortBy as string]: order === 'desc' ? -1 : 1 })
      .skip(skip)
      .limit(parseInt(limit as string))
      .select('-__v');

    const total = await Order.countDocuments(query);

    // Calculate summary
    const summary = orders.reduce((acc, order) => {
      acc.totalOrders += 1;
      acc.totalAmount += order.totalAmount || 0;
      acc.pendingOrders += order.status === 'pending' ? 1 : 0;
      acc.approvedOrders += order.status === 'approved' ? 1 : 0;
      acc.rejectedOrders += order.status === 'rejected' ? 1 : 0;
      acc.pendingAmount += order.status === 'pending' ? (order.totalAmount || 0) : 0;
      acc.approvedAmount += order.status === 'approved' ? (order.totalAmount || 0) : 0;
      return acc;
    }, {
      totalOrders: 0,
      totalAmount: 0,
      pendingOrders: 0,
      approvedOrders: 0,
      rejectedOrders: 0,
      pendingAmount: 0,
      approvedAmount: 0,
      averageOrderValue: 0
    });

    summary.averageOrderValue = summary.totalOrders > 0 ? 
      summary.totalAmount / summary.totalOrders : 0;

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      summary,
      data: orders
    });
  } catch (error) {
    console.error('Get shop order history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching shop order history'
    });
  }
};

/**
 * 💰 GET SHOP PAYMENT HISTORY
 */
export const getShopPaymentHistory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;
    const {
      page = 1,
      limit = 20,
      status,
      fromDate,
      toDate,
      sortBy = 'paymentDate',
      order = 'desc'
    } = req.query;

    // Build query
    const query: any = { 
      companyId,
      shopId: id
    };

    if (status) query.status = status;
    
    // Date range
    if (fromDate || toDate) {
      query.paymentDate = {};
      if (fromDate) query.paymentDate.$gte = new Date(fromDate as string);
      if (toDate) query.paymentDate.$lte = new Date(toDate as string);
    }

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const payments = await Payment.find(query)
      .populate('collectedBy', 'name')
      .populate('verifiedBy', 'name')
      .populate('orderId', 'orderNumber')
      .sort({ [sortBy as string]: order === 'desc' ? -1 : 1 })
      .skip(skip)
      .limit(parseInt(limit as string))
      .select('-__v');

    const total = await Payment.countDocuments(query);

    // Calculate summary
    const summary = payments.reduce((acc, payment) => {
      acc.totalPayments += 1;
      acc.totalAmount += payment.amount || 0;
      acc.pendingPayments += payment.status === 'pending' ? 1 : 0;
      acc.verifiedPayments += payment.status === 'verified' ? 1 : 0;
      acc.clearedPayments += payment.status === 'cleared' ? 1 : 0;
      acc.pendingAmount += payment.status === 'pending' ? (payment.amount || 0) : 0;
      acc.verifiedAmount += payment.status === 'verified' ? (payment.amount || 0) : 0;
      return acc;
    }, {
      totalPayments: 0,
      totalAmount: 0,
      pendingPayments: 0,
      verifiedPayments: 0,
      clearedPayments: 0,
      pendingAmount: 0,
      verifiedAmount: 0,
      averagePayment: 0
    });

    summary.averagePayment = summary.totalPayments > 0 ? 
      summary.totalAmount / summary.totalPayments : 0;

    // Get outstanding balance
    const shop = await Shop.findById(id).select('totalSpent');
    const totalPayments = summary.totalAmount;
    const totalSpent = shop?.totalSpent || 0;
    const outstandingBalance = totalSpent - totalPayments;

    res.status(200).json({
      success: true,
      count: payments.length,
      total,
      summary: {
        ...summary,
        outstandingBalance,
        paymentPercentage: totalSpent > 0 ? (totalPayments / totalSpent * 100) : 0
      },
      data: payments
    });
  } catch (error) {
    console.error('Get shop payment history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching shop payment history'
    });
  }
};

// 🔧 HELPER FUNCTIONS

async function getShopStatsData(shopId: string, period: string = 'month') {
  try {
    const shop = await Shop.findById(shopId);
    if (!shop) return null;

    // Calculate date range
    const { startDate, endDate } = getDateRange(period);

    const [
      totalOrders,
      totalSpent,
      thisPeriodOrders,
      thisPeriodSpent,
      paymentSummary,
      recentVisits,
      topProducts
    ] = await Promise.all([
      // Total orders
      Order.countDocuments({ shopId }),
      
      // Total spent
      Order.aggregate([
        { $match: { shopId: new mongoose.Types.ObjectId(shopId), status: 'approved' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      
      // This period orders
      Order.countDocuments({ 
        shopId,
        createdAt: { $gte: startDate, $lte: endDate }
      }),
      
      // This period spent
      Order.aggregate([
        { 
          $match: { 
            shopId: new mongoose.Types.ObjectId(shopId), 
            status: 'approved',
            createdAt: { $gte: startDate, $lte: endDate }
          } 
        },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      
      // Payment summary
      Payment.aggregate([
        { $match: { shopId: new mongoose.Types.ObjectId(shopId) } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            amount: { $sum: '$amount' }
          }
        }
      ]),
      
      // Recent visits (last 30 days)
      Order.find({
        shopId,
        createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
      })
        .distinct('createdAt')
        .then(dates => dates.length),
      
      // Top products
      Order.aggregate([
        { 
          $match: { 
            shopId: new mongoose.Types.ObjectId(shopId), 
            status: 'approved',
            createdAt: { $gte: startDate, $lte: endDate }
          } 
        },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.productId',
            quantity: { $sum: '$items.quantity' },
            amount: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
          }
        },
        { $sort: { quantity: -1 } },
        { $limit: 5 }
      ])
    ]);

    // Get monthly trend
    const monthlyTrend = await Order.aggregate([
      { 
        $match: { 
          shopId: new mongoose.Types.ObjectId(shopId), 
          status: 'approved',
          createdAt: { $gte: new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000) }
        } 
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          orders: { $sum: 1 },
          amount: { $sum: '$totalAmount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 6 }
    ]);

    // Populate top products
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

    // Calculate payment status
    const totalPaid = paymentSummary.reduce((sum, item) => {
      if (item._id === 'verified' || item._id === 'cleared') {
        return sum + (item.amount || 0);
      }
      return sum;
    }, 0);

    const totalSpentAmount = totalSpent[0]?.total || 0;
    const outstandingBalance = totalSpentAmount - totalPaid;

    return {
      overview: {
        totalOrders,
        totalSpent: totalSpentAmount,
        thisPeriodOrders,
        thisPeriodSpent: thisPeriodSpent[0]?.total || 0,
        averageOrderValue: thisPeriodOrders > 0 ? 
          (thisPeriodSpent[0]?.total || 0) / thisPeriodOrders : 0,
        recentVisits
      },
      financial: {
        totalPaid,
        outstandingBalance,
        paymentStatus: outstandingBalance <= 0 ? 'paid' : 
          outstandingBalance < (totalSpentAmount * 0.1) ? 'good' : 
          outstandingBalance < (totalSpentAmount * 0.3) ? 'warning' : 'critical',
        payments: paymentSummary.reduce((acc, item) => {
          acc[item._id] = {
            count: item.count,
            amount: item.amount
          };
          return acc;
        }, {} as Record<string, any>)
      },
      products: {
        topProducts: topProductsWithNames
      },
      trends: {
        monthly: monthlyTrend.map(item => ({
          month: `${item._id.year}-${item._id.month}`,
          orders: item.orders,
          sales: item.amount
        }))
      },
      period: {
        start: startDate,
        end: endDate,
        label: period
      }
    };
  } catch (error) {
    console.error('Get shop stats data error:', error);
    return null;
  }
}

async function getShopStats(shopId: any) {
  return getShopStatsData(shopId.toString(), 'month');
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
  getAllShops,
  getPendingShops,
  getShopsByStatus,
  getShopsByRoute,
  getShopById,
  createShop,
  updateShop,
  deleteShop,
  approveShop,
  rejectShop,
  getShopStats,
  getShopOrderHistory,
  getShopPaymentHistory
};