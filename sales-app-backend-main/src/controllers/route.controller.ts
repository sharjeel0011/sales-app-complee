import type  { Request, Response } from 'express';
import mongoose from 'mongoose';
import Route from '../models/Route.model';
import Shop from '../models/Shop.model';
import User from '../models/User.model';
import Distributor from '../models/Distributor.model';
import Order from '../models/Order.model';
import Attendance from '../models/Attendance.model';

/**
 * 🛣️ GET ALL ROUTES
 */
export const getAllRoutes = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const {
      page = 1,
      limit = 20,
      status,
      city,
      distributorId,
      search,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    // Build query
    const query: any = { companyId };

    // Status filters
    if (status) query.status = status;
    if (city) query.city = city;
    if (distributorId) query.distributorId = distributorId;
    
    // Search
    if (search) {
      query.$or = [
        { routeName: { $regex: search, $options: 'i' } },
        { routeCode: { $regex: search, $options: 'i' } },
        { area: { $regex: search, $options: 'i' } }
      ];
    }

    // Apply access scope filters
    const { filterByAccess } = await import('../middleware/accessControl.middleware');
    const accessFilter = filterByAccess(req, 'route');
    Object.assign(query, accessFilter);

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const routes = await Route.find(query)
      .populate('distributorId', 'name code city')
      .populate('assignedBookerId', 'name phone email')
      .populate('assignedSupervisorId', 'name phone email')
      .populate('createdBy', 'name')
      .sort({ [sortBy as string]: order === 'desc' ? -1 : 1 })
      .skip(skip)
      .limit(parseInt(limit as string))
      .select('-__v');

    const total = await Route.countDocuments(query);

    // Get stats for each route
    const routesWithStats = await Promise.all(
      routes.map(async (route) => {
        const stats = await getRouteStatsData(route._id);
        return {
          ...route.toObject(),
          stats
        };
      })
    );

    res.status(200).json({
      success: true,
      count: routes.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit as string)),
      currentPage: parseInt(page as string),
      data: routesWithStats
    });
  } catch (error) {
    console.error('Get all routes error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching routes'
    });
  }
};

/**
 * 🛣️ GET ROUTE BY ID
 */
export const getRouteById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    const route = await Route.findOne({ _id: id, companyId })
      .populate('distributorId', 'name code city address contactPerson phone')
      .populate('assignedBookerId', 'name phone email assignedRouteIds')
      .populate('assignedSupervisorId', 'name phone email')
      .populate('createdBy', 'name email')
      .select('-__v');

    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Get route stats
    const stats = await getRouteStatsData(route._id);
    
    // Get shops in this route
    const shops = await Shop.find({ 
      companyId, 
      routeId: id,
      status: 'active'
    })
      .select('shopName ownerName phone address location totalOrders totalSpent lastOrderDate')
      .sort('shopName');

    // Get assigned booker details
    let bookerDetails = null;
    if (route.assignedBookerId) {
      bookerDetails = await User.findById(route.assignedBookerId)
        .select('name phone email lastAttendance')
        .populate('lastAttendance', 'date checkIn checkOut');
    }

    // Get recent orders
    const recentOrders = await Order.find({ 
      companyId, 
      routeId: id 
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('shopId', 'shopName')
      .populate('bookerId', 'name')
      .select('orderNumber totalAmount status createdAt');

    // Get today's attendance for assigned booker
    let todayAttendance = null;
    if (route.assignedBookerId) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      todayAttendance = await Attendance.findOne({
        userId: route.assignedBookerId,
        date: { $gte: today }
      });
    }

    res.status(200).json({
      success: true,
      data: {
        route,
        stats,
        shops: {
          count: shops.length,
          list: shops
        },
        assignedBooker: bookerDetails ? {
          ...bookerDetails.toObject(),
          todayAttendance
        } : null,
        recentActivity: {
          orders: recentOrders
        }
      }
    });
  } catch (error) {
    console.error('Get route by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching route'
    });
  }
};

/**
 * ➕ CREATE ROUTE
 */
export const createRoute = async (req: Request, res: Response) => {
  try {
    const { companyId, user } = req;
    const routeData = req.body;

    // Validation
    if (!routeData.routeName || !routeData.city || !routeData.area || !routeData.distributorId) {
      return res.status(400).json({
        success: false,
        message: 'Route name, city, area, and distributor are required'
      });
    }

    // Check if distributor exists and belongs to company
    const distributor = await Distributor.findOne({
      _id: routeData.distributorId,
      companyId
    });

    if (!distributor) {
      return res.status(404).json({
        success: false,
        message: 'Distributor not found'
      });
    }

    // Generate route code
    const cityCode = routeData.city.substring(0, 3).toUpperCase();
    const areaCode = routeData.area.substring(0, 3).toUpperCase();
    const count = await Route.countDocuments({ 
      companyId, 
      distributorId: routeData.distributorId 
    });
    
    const routeCode = `${cityCode}-${areaCode}-${String(count + 1).padStart(3, '0')}`;

    // Create route
    const route = await Route.create({
      ...routeData,
      companyId,
      routeCode,
      createdBy: user.id,
      status: 'active',
      shopsCount: 0,
      totalOrders: 0,
      totalSales: 0
    });

    // Update distributor routes count
    await Distributor.findByIdAndUpdate(
      routeData.distributorId,
      { $inc: { routesCount: 1 } }
    );

    // Populate and send response
    const populatedRoute = await Route.findById(route._id)
      .populate('distributorId', 'name code')
      .populate('createdBy', 'name')
      .select('-__v');

    res.status(201).json({
      success: true,
      message: 'Route created successfully',
      data: populatedRoute
    });
  } catch (error) {
    console.error('Create route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating route'
    });
  }
};

/**
 * ✏️ UPDATE ROUTE
 */
export const updateRoute = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId, user } = req;
    const updates = req.body;

    // Find route
    const route = await Route.findOne({ _id: id, companyId });
    
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Prevent route code change
    if (updates.routeCode && updates.routeCode !== route.routeCode) {
      return res.status(400).json({
        success: false,
        message: 'Route code cannot be changed'
      });
    }

    // Remove non-updatable fields
    delete updates._id;
    delete updates.companyId;
    delete updates.routeCode;
    delete updates.createdAt;
    delete updates.updatedAt;
    delete updates.shopsCount;
    delete updates.totalOrders;
    delete updates.totalSales;

    // Update route
    Object.assign(route, updates);
    await route.save();

    // Populate and send response
    const updatedRoute = await Route.findById(id)
      .populate('distributorId', 'name code')
      .populate('assignedBookerId', 'name phone')
      .populate('assignedSupervisorId', 'name phone')
      .select('-__v');

    res.status(200).json({
      success: true,
      message: 'Route updated successfully',
      data: updatedRoute
    });
  } catch (error) {
    console.error('Update route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating route'
    });
  }
};

/**
 * 🗑️ DELETE ROUTE
 */
export const deleteRoute = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    // Check if route exists
    const route = await Route.findOne({ _id: id, companyId });
    
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Check if route has shops
    const shopCount = await Shop.countDocuments({ routeId: id, status: 'active' });
    if (shopCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete route with ${shopCount} active shops. Reassign shops first.`
      });
    }

    // Check if route has orders
    const orderCount = await Order.countDocuments({ routeId: id });
    if (orderCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete route with ${orderCount} orders. Archive instead.`
      });
    }

    // Get distributor before deleting
    const distributorId = route.distributorId;

    // Soft delete
    route.status = 'inactive';
    await route.save();

    // Update distributor routes count
    if (distributorId) {
      await Distributor.findByIdAndUpdate(
        distributorId,
        { $inc: { routesCount: -1 } }
      );
    }

    // Remove route assignment from booker
    if (route.assignedBookerId) {
      await User.findByIdAndUpdate(
        route.assignedBookerId,
        { $pull: { assignedRouteIds: id } }
      );
    }

    // Remove route assignment from supervisor
    if (route.assignedSupervisorId) {
      await User.findByIdAndUpdate(
        route.assignedSupervisorId,
        { $pull: { assignedRouteIds: id } }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Route deactivated successfully'
    });
  } catch (error) {
    console.error('Delete route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting route'
    });
  }
};

/**
 * 🟢 ACTIVATE ROUTE
 */
export const activateRoute = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    const route = await Route.findOneAndUpdate(
      { _id: id, companyId },
      { $set: { status: 'active' } },
      { new: true }
    )
      .populate('distributorId', 'name')
      .populate('assignedBookerId', 'name')
      .select('-__v');

    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Update distributor routes count
    if (route.status === 'active' && route.distributorId) {
      await Distributor.findByIdAndUpdate(
        route.distributorId,
        { $inc: { routesCount: 1 } }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Route activated successfully',
      data: route
    });
  } catch (error) {
    console.error('Activate route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error activating route'
    });
  }
};

/**
 * 🔴 DEACTIVATE ROUTE
 */
export const deactivateRoute = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    const route = await Route.findOneAndUpdate(
      { _id: id, companyId },
      { $set: { status: 'inactive' } },
      { new: true }
    )
      .populate('distributorId', 'name')
      .populate('assignedBookerId', 'name')
      .select('-__v');

    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Update distributor routes count
    if (route.status === 'inactive' && route.distributorId) {
      await Distributor.findByIdAndUpdate(
        route.distributorId,
        { $inc: { routesCount: -1 } }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Route deactivated successfully',
      data: route
    });
  } catch (error) {
    console.error('Deactivate route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deactivating route'
    });
  }
};

/**
 * 👤 ASSIGN BOOKER TO ROUTE
 */
export const assignBookerToRoute = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId, user: currentUser } = req;
    const { bookerId } = req.body;

    if (!bookerId) {
      return res.status(400).json({
        success: false,
        message: 'Booker ID is required'
      });
    }

    // Find route
    const route = await Route.findOne({ _id: id, companyId });
    
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Check if user exists and is booker (TSE) role
    const booker = await User.findOne({ 
      _id: bookerId, 
      companyId, 
      role: 'tse',
      status: 'active'
    });
    
    if (!booker) {
      return res.status(404).json({
        success: false,
        message: 'Active booker (TSE) not found'
      });
    }

    // Check if current user has permission to assign to this route
    if (currentUser.role !== 'company_admin' && currentUser.role !== 'super_admin') {
      if (currentUser.role === 'manager') {
        // Manager can only assign to routes in their assigned distributors
        const routeDistributor = await Distributor.findById(route.distributorId);
        if (!routeDistributor || !currentUser.assignedDistributorIds?.includes(routeDistributor._id.toString())) {
          return res.status(403).json({
            success: false,
            message: 'Access denied. You cannot assign bookers to this route.'
          });
        }
      }
    }

    // Remove booker from previous route if any
    const previousRoute = await Route.findOneAndUpdate(
      { assignedBookerId: bookerId, _id: { $ne: id } },
      { $unset: { assignedBookerId: 1 } },
      { new: true }
    );

    // If previous route existed, update its shops count
    if (previousRoute) {
      const previousShopsCount = await Shop.countDocuments({ 
        routeId: previousRoute._id,
        status: 'active'
      });
      previousRoute.shopsCount = previousShopsCount;
      await previousRoute.save();
    }

    // Update route
    route.assignedBookerId = bookerId;
    
    // Update shops count for current route
    const shopsCount = await Shop.countDocuments({ 
      routeId: id,
      status: 'active'
    });
    route.shopsCount = shopsCount;
    
    await route.save();

    // Update booker's assigned routes
    if (!booker.assignedRouteIds.includes(route._id)) {
      booker.assignedRouteIds.push(route._id);
      await booker.save();
    }

    const updatedRoute = await Route.findById(id)
      .populate('assignedBookerId', 'name phone email')
      .populate('distributorId', 'name')
      .select('-__v');

    res.status(200).json({
      success: true,
      message: 'Booker assigned to route successfully',
      data: updatedRoute
    });
  } catch (error) {
    console.error('Assign booker error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error assigning booker'
    });
  }
};

/**
 * 👤 UNASSIGN BOOKER FROM ROUTE
 */
export const unassignBookerFromRoute = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    // Find route
    const route = await Route.findOne({ _id: id, companyId });
    
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    if (!route.assignedBookerId) {
      return res.status(400).json({
        success: false,
        message: 'No booker assigned to this route'
      });
    }

    const bookerId = route.assignedBookerId;

    // Update route
    route.assignedBookerId = undefined;
    await route.save();

    // Update booker's assigned routes
    await User.findByIdAndUpdate(
      bookerId,
      { $pull: { assignedRouteIds: id } }
    );

    const updatedRoute = await Route.findById(id)
      .populate('distributorId', 'name')
      .select('-__v');

    res.status(200).json({
      success: true,
      message: 'Booker unassigned from route successfully',
      data: updatedRoute
    });
  } catch (error) {
    console.error('Unassign booker error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error unassigning booker'
    });
  }
};

/**
 * 🏪 ADD SHOP TO ROUTE
 */
export const addShopToRoute = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;
    const { shopId } = req.body;

    if (!shopId) {
      return res.status(400).json({
        success: false,
        message: 'Shop ID is required'
      });
    }

    // Find route
    const route = await Route.findOne({ _id: id, companyId });
    
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Find shop
    const shop = await Shop.findOne({ 
      _id: shopId, 
      companyId,
      status: 'active'
    });
    
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: 'Active shop not found'
      });
    }

    // Check if shop already has a route
    if (shop.routeId && shop.routeId.toString() !== id) {
      // Remove from previous route
      await Route.findByIdAndUpdate(
        shop.routeId,
        { $inc: { shopsCount: -1 } }
      );
    }

    // Update shop
    shop.routeId = id;
    await shop.save();

    // Update route shops count
    const shopsCount = await Shop.countDocuments({ 
      routeId: id,
      status: 'active'
    });
    route.shopsCount = shopsCount;
    await route.save();

    // Populate and return updated shop
    const updatedShop = await Shop.findById(shopId)
      .populate('routeId', 'routeName routeCode')
      .select('-__v');

    res.status(200).json({
      success: true,
      message: 'Shop added to route successfully',
      data: {
        shop: updatedShop,
        route: {
          _id: route._id,
          routeName: route.routeName,
          shopsCount: route.shopsCount
        }
      }
    });
  } catch (error) {
    console.error('Add shop to route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding shop to route'
    });
  }
};

/**
 * 🏪 REMOVE SHOP FROM ROUTE
 */
export const removeShopFromRoute = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;
    const { shopId } = req.body;

    if (!shopId) {
      return res.status(400).json({
        success: false,
        message: 'Shop ID is required'
      });
    }

    // Find route
    const route = await Route.findOne({ _id: id, companyId });
    
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Find shop
    const shop = await Shop.findOne({ 
      _id: shopId, 
      companyId,
      routeId: id
    });
    
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: 'Shop not found in this route'
      });
    }

    // Update shop
    shop.routeId = undefined;
    await shop.save();

    // Update route shops count
    const shopsCount = await Shop.countDocuments({ 
      routeId: id,
      status: 'active'
    });
    route.shopsCount = shopsCount;
    await route.save();

    res.status(200).json({
      success: true,
      message: 'Shop removed from route successfully',
      data: {
        shop: {
          _id: shop._id,
          shopName: shop.shopName
        },
        route: {
          _id: route._id,
          routeName: route.routeName,
          shopsCount: route.shopsCount
        }
      }
    });
  } catch (error) {
    console.error('Remove shop from route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error removing shop from route'
    });
  }
};

/**
 * 🏪 GET ROUTE SHOPS
 */
export const getRouteShops = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;
    const {
      page = 1,
      limit = 20,
      status,
      search,
      sortBy = 'shopName',
      order = 'asc'
    } = req.query;

    // Build query
    const query: any = { 
      companyId,
      routeId: id
    };

    if (status) query.status = status;
    
    if (search) {
      query.$or = [
        { shopName: { $regex: search, $options: 'i' } },
        { ownerName: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const shops = await Shop.find(query)
      .select('shopName ownerName phone address location totalOrders totalSpent lastOrderDate status approvedBy approvedAt')
      .sort({ [sortBy as string]: order === 'asc' ? 1 : -1 })
      .skip(skip)
      .limit(parseInt(limit as string));

    const total = await Shop.countDocuments(query);

    // Get route details
    const route = await Route.findById(id)
      .select('routeName routeCode city area assignedBookerId');

    // Get assigned booker details if any
    let assignedBooker = null;
    if (route?.assignedBookerId) {
      assignedBooker = await User.findById(route.assignedBookerId)
        .select('name phone email');
    }

    // Calculate shop stats
    const shopStats = shops.reduce((acc, shop) => {
      acc.totalOrders += shop.totalOrders || 0;
      acc.totalSpent += shop.totalSpent || 0;
      acc.activeShops += shop.status === 'active' ? 1 : 0;
      acc.pendingShops += shop.status === 'pending' ? 1 : 0;
      return acc;
    }, {
      totalOrders: 0,
      totalSpent: 0,
      activeShops: 0,
      pendingShops: 0,
      averageSpentPerShop: 0
    });

    shopStats.averageSpentPerShop = shopStats.activeShops > 0 ? 
      shopStats.totalSpent / shopStats.activeShops : 0;

    res.status(200).json({
      success: true,
      route: {
        _id: route?._id,
        routeName: route?.routeName,
        routeCode: route?.routeCode,
        city: route?.city,
        area: route?.area,
        assignedBooker
      },
      stats: shopStats,
      count: shops.length,
      total,
      data: shops
    });
  } catch (error) {
    console.error('Get route shops error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching route shops'
    });
  }
};

/**
 * 📊 GET ROUTE STATS
 */
export const getRouteStats = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;
    const { period = 'month' } = req.query;

    const stats = await getRouteStatsData(id, period as string);

    if (!stats) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get route stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching route stats'
    });
  }
};

// 🔧 HELPER FUNCTIONS

async function getRouteStatsData(routeId: any, period: string = 'month') {
  try {
    const route = await Route.findById(routeId);
    if (!route) return null;

    // Calculate date range
    const { startDate, endDate } = getDateRange(period);

    const [
      shopsCount,
      activeBooker,
      totalOrders,
      totalSales,
      thisPeriodOrders,
      thisPeriodSales,
      topShops,
      dailyPerformance
    ] = await Promise.all([
      // Shops count
      Shop.countDocuments({ 
        routeId, 
        status: 'active'
      }),
      
      // Active booker details
      route.assignedBookerId ? User.findById(route.assignedBookerId)
        .select('name phone email lastAttendance')
        .populate('lastAttendance', 'date checkIn checkOut') : null,
      
      // Total orders
      Order.countDocuments({ routeId }),
      
      // Total sales
      Order.aggregate([
        { $match: { routeId, status: 'approved' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      
      // This period orders
      Order.countDocuments({ 
        routeId,
        createdAt: { $gte: startDate, $lte: endDate }
      }),
      
      // This period sales
      Order.aggregate([
        { 
          $match: { 
            routeId, 
            status: 'approved',
            createdAt: { $gte: startDate, $lte: endDate }
          } 
        },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      
      // Top shops
      Order.aggregate([
        { 
          $match: { 
            routeId, 
            status: 'approved',
            createdAt: { $gte: startDate, $lte: endDate }
          } 
        },
        {
          $group: {
            _id: '$shopId',
            orders: { $sum: 1 },
            amount: { $sum: '$totalAmount' }
          }
        },
        { $sort: { amount: -1 } },
        { $limit: 5 }
      ]),
      
      // Daily performance
      Order.aggregate([
        { 
          $match: { 
            routeId, 
            status: 'approved',
            createdAt: { $gte: startDate, $lte: endDate }
          } 
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            orders: { $sum: 1 },
            amount: { $sum: '$totalAmount' }
          }
        },
        { $sort: { '_id': 1 } }
      ])
    ]);

    // Populate top shops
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

    // Get booker attendance for period
    let bookerAttendance = null;
    if (activeBooker) {
      bookerAttendance = await Attendance.find({
        userId: activeBooker._id,
        date: { $gte: startDate, $lte: endDate }
      })
        .sort({ date: -1 })
        .limit(30);
    }

    // Get recent visits (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentVisits = await Order.find({
      routeId,
      createdAt: { $gte: sevenDaysAgo }
    })
      .distinct('shopId');

    const visitedShops = recentVisits.length;
    const totalShops = shopsCount;
    const visitPercentage = totalShops > 0 ? (visitedShops / totalShops * 100) : 0;

    return {
      overview: {
        shops: {
          total: totalShops,
          visited: visitedShops,
          visitPercentage: Math.round(visitPercentage)
        },
        orders: {
          total: totalOrders,
          thisPeriod: thisPeriodOrders,
          totalSales: totalSales[0]?.total || 0,
          thisPeriodSales: thisPeriodSales[0]?.total || 0,
          averageOrderValue: thisPeriodOrders > 0 ? 
            (thisPeriodSales[0]?.total || 0) / thisPeriodOrders : 0
        }
      },
      assignedBooker: activeBooker ? {
        ...activeBooker.toObject(),
        attendance: bookerAttendance
      } : null,
      performance: {
        period: {
          start: startDate,
          end: endDate,
          label: period
        },
        daily: dailyPerformance.map(day => ({
          date: day._id,
          orders: day.orders,
          sales: day.amount
        })),
        topShops: topShopsWithNames
      },
      targets: {
        dailyTarget: route.dailyTarget || 0,
        achievement: thisPeriodOrders > 0 && route.dailyTarget > 0 ? 
          (thisPeriodSales[0]?.total || 0) / (route.dailyTarget * getDaysInPeriod(period)) * 100 : 0
      }
    };
  } catch (error) {
    console.error('Get route stats data error:', error);
    return null;
  }
}

async function getRouteStats(routeId: any) {
  return getRouteStatsData(routeId, 'month');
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

function getDaysInPeriod(period: string) {
  switch (period) {
    case 'today': return 1;
    case 'week': return 7;
    case 'month': return 30;
    case 'quarter': return 90;
    case 'year': return 365;
    default: return 30;
  }
}

export default {
  getAllRoutes,
  getRouteById,
  createRoute,
  updateRoute,
  deleteRoute,
  activateRoute,
  deactivateRoute,
  assignBookerToRoute,
  unassignBookerFromRoute,
  addShopToRoute,
  removeShopFromRoute,
  getRouteShops,
  getRouteStats
};