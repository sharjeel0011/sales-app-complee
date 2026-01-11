import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import Distributor from '../models/Distributor.model';
import User from '../models/User.model';
import Route from '../models/Route.model';
import Shop from '../models/Shop.model';
import Order from '../models/Order.model';

/**
 * 🏢 GET ALL DISTRIBUTORS
 */
export const getAllDistributors = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const {
      page = 1,
      limit = 20,
      status,
      city,
      warehouseType,
      search,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    // Build query
    const query: any = { companyId };

    if (status) query.status = status;
    if (city) query.city = city;
    if (warehouseType) query.warehouseType = warehouseType;
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
        { contactPerson: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    // Apply access scope filters
    const { filterByAccess } = await import('../middleware/accessControl.middleware');
    const accessFilter = filterByAccess(req, 'distributor');
    Object.assign(query, accessFilter);

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const distributors = await Distributor.find(query)
      .populate('assignedKPOId', 'name email phone')
      .populate('assignedManagerIds', 'name email')
      .populate('assignedCityCoordinatorId', 'name email')
      .populate('companyAdminId', 'name email')
      .populate('createdBy', 'name email')
      .sort({ [sortBy as string]: order === 'desc' ? -1 : 1 })
      .skip(skip)
      .limit(parseInt(limit as string))
      .select('-__v');

    const total = await Distributor.countDocuments(query);

    // Get stats for each distributor
    const distributorsWithStats = await Promise.all(
      distributors.map(async (distributor) => {
        const stats = await getDistributorStatsData(distributor._id);
        return {
          ...distributor.toObject(),
          stats
        };
      })
    );

    res.status(200).json({
      success: true,
      count: distributors.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit as string)),
      currentPage: parseInt(page as string),
      data: distributorsWithStats
    });
  } catch (error) {
    console.error('Get all distributors error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching distributors'
    });
  }
};

/**
 * 🏢 GET DISTRIBUTORS BY CITY
 */
export const getDistributorsByCity = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const { city } = req.params;

    const distributors = await Distributor.find({ 
      companyId, 
      city,
      status: 'active'
    })
      .populate('assignedKPOId', 'name phone')
      .populate('assignedManagerIds', 'name')
      .select('name code contactPerson phone address warehouseType currentStockValue');

    res.status(200).json({
      success: true,
      count: distributors.length,
      data: distributors
    });
  } catch (error) {
    console.error('Get distributors by city error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching distributors by city'
    });
  }
};

/**
 * 🏢 GET DISTRIBUTOR BY ID
 */
export const getDistributorById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    const distributor = await Distributor.findOne({ _id: id, companyId })
      .populate('assignedKPOId', 'name email phone')
      .populate('assignedManagerIds', 'name email phone')
      .populate('assignedCityCoordinatorId', 'name email phone')
      .populate('companyAdminId', 'name email')
      .populate('createdBy', 'name email')
      .select('-__v');

    if (!distributor) {
      return res.status(404).json({
        success: false,
        message: 'Distributor not found'
      });
    }

    // Get distributor stats
    const stats = await getDistributorStatsData(distributor._id);
    
    // Get assigned users
    const assignedUsers = await User.find({
      companyId,
      $or: [
        { assignedDistributorIds: id },
        { _id: distributor.assignedKPOId },
        { _id: { $in: distributor.assignedManagerIds } }
      ]
    }).select('name email role phone status');

    // Get recent orders
    const recentOrders = await Order.find({ 
      companyId,
      distributorId: id 
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('shopId', 'shopName ownerName')
      .populate('bookerId', 'name');

    res.status(200).json({
      success: true,
      data: {
        distributor,
        stats,
        assignedUsers,
        recentOrders
      }
    });
  } catch (error) {
    console.error('Get distributor by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching distributor'
    });
  }
};

/**
 * ➕ CREATE DISTRIBUTOR
 */
export const createDistributor = async (req: Request, res: Response) => {
  try {
    const { companyId, user } = req;
    const distributorData = req.body;

    // Validation
    if (!distributorData.name || !distributorData.city || !distributorData.contactPerson || !distributorData.phone) {
      return res.status(400).json({
        success: false,
        message: 'Name, city, contact person, and phone are required'
      });
    }

    // Generate distributor code
    const cityCode = distributorData.city.substring(0, 3).toUpperCase();
    const count = await Distributor.countDocuments({ companyId });
    const code = `${cityCode}-DIST-${String(count + 1).padStart(3, '0')}`;

    // Create distributor
    const distributor = await Distributor.create({
      ...distributorData,
      companyId,
      code,
      createdBy: user.id,
      status: 'active',
      isVerified: true
    });

    // Populate and send response
    const populatedDistributor = await Distributor.findById(distributor._id)
      .populate('createdBy', 'name email')
      .select('-__v');

    res.status(201).json({
      success: true,
      message: 'Distributor created successfully',
      data: populatedDistributor
    });
  } catch (error) {
    console.error('Create distributor error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating distributor'
    });
  }
};

/**
 * ✏️ UPDATE DISTRIBUTOR
 */
export const updateDistributor = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId, user } = req;
    const updates = req.body;

    // Find distributor
    const distributor = await Distributor.findOne({ _id: id, companyId });
    
    if (!distributor) {
      return res.status(404).json({
        success: false,
        message: 'Distributor not found'
      });
    }

    // Remove non-updatable fields
    delete updates._id;
    delete updates.companyId;
    delete updates.code; // Code cannot be changed
    delete updates.createdAt;
    delete updates.updatedAt;

    // Update distributor
    Object.assign(distributor, updates);
    distributor.updatedBy = user.id;
    await distributor.save();

    // Populate and send response
    const updatedDistributor = await Distributor.findById(id)
      .populate('assignedKPOId', 'name email')
      .populate('assignedManagerIds', 'name email')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .select('-__v');

    res.status(200).json({
      success: true,
      message: 'Distributor updated successfully',
      data: updatedDistributor
    });
  } catch (error) {
    console.error('Update distributor error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating distributor'
    });
  }
};

/**
 * 🗑️ DELETE DISTRIBUTOR
 */
export const deleteDistributor = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    // Check if distributor exists
    const distributor = await Distributor.findOne({ _id: id, companyId });
    
    if (!distributor) {
      return res.status(404).json({
        success: false,
        message: 'Distributor not found'
      });
    }

    // Check if distributor has routes
    const routeCount = await Route.countDocuments({ distributorId: id });
    if (routeCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete distributor with ${routeCount} routes assigned. Please reassign routes first.`
      });
    }

    // Soft delete
    distributor.status = 'inactive';
    await distributor.save();

    // Remove distributor assignment from users
    await User.updateMany(
      { companyId, assignedDistributorIds: id },
      { $pull: { assignedDistributorIds: id } }
    );

    res.status(200).json({
      success: true,
      message: 'Distributor deactivated successfully'
    });
  } catch (error) {
    console.error('Delete distributor error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting distributor'
    });
  }
};

/**
 * 🟢 ACTIVATE DISTRIBUTOR
 */
export const activateDistributor = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    const distributor = await Distributor.findOneAndUpdate(
      { _id: id, companyId },
      { $set: { status: 'active' } },
      { new: true }
    ).select('-__v');

    if (!distributor) {
      return res.status(404).json({
        success: false,
        message: 'Distributor not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Distributor activated successfully',
      data: distributor
    });
  } catch (error) {
    console.error('Activate distributor error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error activating distributor'
    });
  }
};

/**
 * 🔴 DEACTIVATE DISTRIBUTOR
 */
export const deactivateDistributor = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    const distributor = await Distributor.findOneAndUpdate(
      { _id: id, companyId },
      { $set: { status: 'inactive' } },
      { new: true }
    ).select('-__v');

    if (!distributor) {
      return res.status(404).json({
        success: false,
        message: 'Distributor not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Distributor deactivated successfully',
      data: distributor
    });
  } catch (error) {
    console.error('Deactivate distributor error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deactivating distributor'
    });
  }
};

/**
 * 👤 ASSIGN KPO TO DISTRIBUTOR
 */
export const assignKPOToDistributor = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;
    const { kpoId } = req.body;

    if (!kpoId) {
      return res.status(400).json({
        success: false,
        message: 'KPO ID is required'
      });
    }

    // Find distributor
    const distributor = await Distributor.findOne({ _id: id, companyId });
    
    if (!distributor) {
      return res.status(404).json({
        success: false,
        message: 'Distributor not found'
      });
    }

    // Check if user exists and is KPO role
    const kpoUser = await User.findOne({ 
      _id: kpoId, 
      companyId, 
      role: 'kpo',
      status: 'active'
    });
    
    if (!kpoUser) {
      return res.status(404).json({
        success: false,
        message: 'Active KPO user not found'
      });
    }

    // Remove KPO from previous distributor if any
    if (distributor.assignedKPOId) {
      const previousDistributor = await Distributor.findOneAndUpdate(
        { assignedKPOId: distributor.assignedKPOId, _id: { $ne: id } },
        { $unset: { assignedKPOId: 1 } },
        { new: true }
      );
    }

    // Update distributor
    distributor.assignedKPOId = kpoId;
    await distributor.save();

    // Update KPO user
    kpoUser.assignedDistributorIds = [distributor._id];
    kpoUser.distributorId = distributor._id;
    await kpoUser.save();

    const updatedDistributor = await Distributor.findById(id)
      .populate('assignedKPOId', 'name email phone')
      .select('-__v');

    res.status(200).json({
      success: true,
      message: 'KPO assigned to distributor successfully',
      data: updatedDistributor
    });
  } catch (error) {
    console.error('Assign KPO error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error assigning KPO'
    });
  }
};

/**
 * 👥 ASSIGN MANAGER TO DISTRIBUTOR
 */
export const assignManagerToDistributor = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;
    const { managerId } = req.body;

    if (!managerId) {
      return res.status(400).json({
        success: false,
        message: 'Manager ID is required'
      });
    }

    // Find distributor
    const distributor = await Distributor.findOne({ _id: id, companyId });
    
    if (!distributor) {
      return res.status(404).json({
        success: false,
        message: 'Distributor not found'
      });
    }

    // Check if user exists and is manager role
    const managerUser = await User.findOne({ 
      _id: managerId, 
      companyId, 
      role: 'manager',
      status: 'active'
    });
    
    if (!managerUser) {
      return res.status(404).json({
        success: false,
        message: 'Active manager user not found'
      });
    }

    // Add manager to distributor if not already assigned
    if (!distributor.assignedManagerIds.includes(managerId)) {
      distributor.assignedManagerIds.push(managerId);
      await distributor.save();
    }

    // Add distributor to manager's assigned list
    if (!managerUser.assignedDistributorIds.includes(distributor._id)) {
      managerUser.assignedDistributorIds.push(distributor._id);
      await managerUser.save();
    }

    const updatedDistributor = await Distributor.findById(id)
      .populate('assignedManagerIds', 'name email phone')
      .select('-__v');

    res.status(200).json({
      success: true,
      message: 'Manager assigned to distributor successfully',
      data: updatedDistributor
    });
  } catch (error) {
    console.error('Assign manager error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error assigning manager'
    });
  }
};

/**
 * 📊 GET DISTRIBUTOR STATS
 */
export const getDistributorStats = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    const stats = await getDistributorStatsData(id);

    if (!stats) {
      return res.status(404).json({
        success: false,
        message: 'Distributor not found'
      });
    }

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get distributor stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching distributor stats'
    });
  }
};

/**
 * 🛣️ GET DISTRIBUTOR ROUTES
 */
export const getDistributorRoutes = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    const routes = await Route.find({ 
      companyId, 
      distributorId: id,
      status: 'active'
    })
      .populate('assignedBookerId', 'name phone')
      .populate('assignedSupervisorId', 'name')
      .select('routeName routeCode city area shopsCount dailyTarget totalOrders totalSales lastVisitDate');

    res.status(200).json({
      success: true,
      count: routes.length,
      data: routes
    });
  } catch (error) {
    console.error('Get distributor routes error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching distributor routes'
    });
  }
};

// 🔧 HELPER FUNCTIONS

async function getDistributorStatsData(distributorId: string) {
  try {
    const distributor = await Distributor.findById(distributorId);
    if (!distributor) return null;

    const [
      routeCount,
      shopCount,
      activeBookers,
      totalOrders,
      totalSales,
      thisMonthOrders,
      thisMonthSales
    ] = await Promise.all([
      Route.countDocuments({ distributorId, status: 'active' }),
      Shop.countDocuments({ distributorId, status: 'active' }),
      User.countDocuments({ 
        assignedDistributorIds: distributorId, 
        role: 'tse',
        status: 'active'
      }),
      Order.countDocuments({ distributorId }),
      Order.aggregate([
        { $match: { distributorId, status: 'delivered' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Order.countDocuments({ 
        distributorId,
        createdAt: { 
          $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) 
        }
      }),
      Order.aggregate([
        { 
          $match: { 
            distributorId, 
            status: 'delivered',
            createdAt: { 
              $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) 
            }
          } 
        },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ])
    ]);

    // Get sales by day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailySales = await Order.aggregate([
      {
        $match: {
          distributorId,
          status: 'delivered',
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          sales: { $sum: '$totalAmount' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } },
      { $limit: 7 }
    ]);

    return {
      overview: {
        routes: routeCount,
        shops: shopCount,
        activeBookers,
        totalOrders,
        totalSales: totalSales[0]?.total || 0,
        thisMonth: {
          orders: thisMonthOrders,
          sales: thisMonthSales[0]?.total || 0
        }
      },
      dailySales: dailySales.map(item => ({
        date: item._id,
        sales: item.sales,
        orders: item.orders
      })),
      warehouse: {
        currentStockValue: distributor.currentStockValue || 0,
        warehouseCapacity: distributor.warehouseCapacity || 0,
        utilization: distributor.warehouseCapacity ? 
          Math.round((distributor.currentStockValue || 0) / distributor.warehouseCapacity * 100) : 0
      },
      financial: {
        creditLimit: distributor.creditLimit || 0,
        currentBalance: distributor.currentBalance || 0,
        availableCredit: (distributor.creditLimit || 0) - (distributor.currentBalance || 0)
      }
    };
  } catch (error) {
    console.error('Get distributor stats data error:', error);
    return null;
  }
}

export default {
  getAllDistributors,
  getDistributorsByCity,
  getDistributorById,
  createDistributor,
  updateDistributor,
  deleteDistributor,
  activateDistributor,
  deactivateDistributor,
  assignKPOToDistributor,
  assignManagerToDistributor,
  getDistributorStats,
  getDistributorRoutes
};