import type { Request, Response } from 'express';
import Company from '../models/Company.model.ts';
import User from '../models/User.model.ts';
import Distributor from '../models/Distributor.model.ts';
import Shop from '../models/Shop.model.ts';
import Order from '../models/Order.model.ts';

/**
 * 🏢 GET ALL COMPANIES (Super Admin Only)
 */
export const getAllCompanies = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      subscriptionPlan,
      search,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    // Build query
    const query: any = {};

    if (status) query.status = status;
    if (subscriptionPlan) query.subscriptionPlan = subscriptionPlan;
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
        { adminEmail: { $regex: search, $options: 'i' } },
        { adminName: { $regex: search, $options: 'i' } }
      ];
    }

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const companies = await Company.find(query)
      .sort({ [sortBy as string]: order === 'desc' ? -1 : 1 })
      .skip(skip)
      .limit(parseInt(limit as string))
      .select('-__v');

    const total = await Company.countDocuments(query);

    // Get stats for each company
    const companiesWithStats = await Promise.all(
      companies.map(async (company) => {
        const stats = await getCompanyStats(company._id);
        return {
          ...company.toObject(),
          stats
        };
      })
    );

    res.status(200).json({
      success: true,
      count: companies.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit as string)),
      currentPage: parseInt(page as string),
      data: companiesWithStats
    });
  } catch (error) {
    console.error('Get all companies error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching companies'
    });
  }
};

/**
 * 🏢 GET COMPANY BY ID
 */
export const getCompanyById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const company = await Company.findById(id).select('-__v');
    
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Get company stats
    const stats = await getCompanyStats(company._id);
    
    // Get recent activity
    const recentOrders = await Order.find({ companyId: id })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('shopId', 'shopName')
      .populate('bookerId', 'name');

    res.status(200).json({
      success: true,
      data: {
        company,
        stats,
        recentActivity: {
          orders: recentOrders
        }
      }
    });
  } catch (error) {
    console.error('Get company by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching company'
    });
  }
};

/**
 * 🏢 CREATE COMPANY (Super Admin)
 */
export const createCompany = async (req: Request, res: Response) => {
  try {
    const {
      name,
      adminName,
      adminEmail,
      phone,
      address,
      subscriptionPlan = 'basic',
      subscriptionStatus = 'trial',
      limits
    } = req.body;

    // Validation
    if (!name || !adminName || !adminEmail || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Name, admin name, admin email, and phone are required'
      });
    }

    // Check if company already exists
    const existingCompany = await Company.findOne({
      $or: [{ name }, { adminEmail }]
    });

    if (existingCompany) {
      return res.status(400).json({
        success: false,
        message: 'Company name or admin email already exists'
      });
    }

    // Generate company code
    const code = `COMP${Date.now().toString().slice(-6)}`;

    // Default limits
    const defaultLimits = {
      users: 10,
      bookers: 5,
      shops: 50,
      products: 100,
      ...limits
    };

    // Create company
    const company = await Company.create({
      name,
      code,
      adminEmail,
      adminName,
      phone,
      address,
      subscriptionPlan,
      subscriptionStatus,
      subscriptionStartDate: new Date(),
      subscriptionEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days trial
      limits: defaultLimits,
      usage: {
        users: 0,
        bookers: 0,
        shops: 0,
        products: 0
      },
      status: 'active',
      isVerified: true
    });

    // Create default admin user
    const defaultPassword = 'Admin@123';
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    const adminUser = await User.create({
      companyId: company._id,
      name: adminName,
      email: adminEmail,
      phone,
      password: hashedPassword,
      role: 'company_admin',
      permissions: {
        viewOrders: true,
        createOrder: true,
        updateOrder: true,
        deleteOrder: true,
        approveOrder: true,
        viewProducts: true,
        createProduct: true,
        updateProduct: true,
        deleteProduct: true,
        viewShops: true,
        createShop: true,
        updateShop: true,
        deleteShop: true,
        approveShop: true,
        viewStock: true,
        updateStock: true,
        viewUsers: true,
        createUser: true,
        updateUser: true,
        deleteUser: true,
        viewReports: true,
        exportReports: true,
        viewSettings: true,
        updateSettings: true
      },
      status: 'active',
      isEmailVerified: true
    });

    // Update company usage
    company.usage.users = 1;
    await company.save();

    res.status(201).json({
      success: true,
      message: 'Company created successfully',
      data: {
        company: {
          _id: company._id,
          name: company.name,
          code: company.code,
          subscriptionPlan: company.subscriptionPlan,
          subscriptionStatus: company.subscriptionStatus
        },
        admin: {
          _id: adminUser._id,
          email: adminUser.email,
          defaultPassword // Remove in production
        }
      }
    });
  } catch (error) {
    console.error('Create company error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating company'
    });
  }
};

/**
 * 🏢 UPDATE COMPANY
 */
export const updateCompany = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Remove non-updatable fields
    delete updates._id;
    delete updates.code;
    delete updates.adminEmail; // Admin email cannot be changed
    delete updates.createdAt;
    delete updates.updatedAt;

    const company = await Company.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-__v');

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Company updated successfully',
      data: company
    });
  } catch (error) {
    console.error('Update company error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating company'
    });
  }
};

/**
 * 🏢 DELETE COMPANY
 */
export const deleteCompany = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if company exists
    const company = await Company.findById(id);
    
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Soft delete - mark as inactive
    company.status = 'inactive';
    await company.save();

    // Also deactivate all users of this company
    await User.updateMany(
      { companyId: id },
      { $set: { status: 'inactive' } }
    );

    res.status(200).json({
      success: true,
      message: 'Company deactivated successfully'
    });
  } catch (error) {
    console.error('Delete company error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting company'
    });
  }
};

/**
 * 🟢 ACTIVATE COMPANY
 */
export const activateCompany = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const company = await Company.findByIdAndUpdate(
      id,
      { 
        $set: { 
          status: 'active',
          subscriptionStatus: 'active'
        } 
      },
      { new: true }
    );

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Activate all users
    await User.updateMany(
      { companyId: id },
      { $set: { status: 'active' } }
    );

    res.status(200).json({
      success: true,
      message: 'Company activated successfully',
      data: company
    });
  } catch (error) {
    console.error('Activate company error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error activating company'
    });
  }
};

/**
 * 🔴 DEACTIVATE COMPANY
 */
export const deactivateCompany = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const company = await Company.findByIdAndUpdate(
      id,
      { $set: { status: 'inactive' } },
      { new: true }
    );

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Deactivate all users
    await User.updateMany(
      { companyId: id },
      { $set: { status: 'inactive' } }
    );

    res.status(200).json({
      success: true,
      message: 'Company deactivated successfully',
      data: company
    });
  } catch (error) {
    console.error('Deactivate company error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deactivating company'
    });
  }
};

/**
 * ⚠️ SUSPEND COMPANY
 */
export const suspendCompany = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const company = await Company.findByIdAndUpdate(
      id,
      { 
        $set: { 
          status: 'suspended',
          subscriptionStatus: 'suspended'
        } 
      },
      { new: true }
    );

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Suspend all users
    await User.updateMany(
      { companyId: id },
      { $set: { status: 'suspended' } }
    );

    res.status(200).json({
      success: true,
      message: `Company suspended${reason ? `: ${reason}` : ''}`,
      data: company
    });
  } catch (error) {
    console.error('Suspend company error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error suspending company'
    });
  }
};

/**
 * 📊 GET COMPANY STATS
 */
export const getCompanyStats = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const companyId = id || req.companyId;

    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: 'Company ID is required'
      });
    }

    const stats = await getCompanyStatsData(companyId);

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get company stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching company stats'
    });
  }
};

// 🔧 HELPER FUNCTIONS

async function getCompanyStatsData(companyId: string) {
  try {
    const [
      totalUsers,
      totalBookers,
      totalShops,
      totalProducts,
      totalDistributors,
      totalRoutes,
      totalOrders,
      totalSales,
      activeUsers,
      pendingShops
    ]: any = await Promise.all([
      User.countDocuments({ companyId }),
      User.countDocuments({ companyId, role: 'tse' }),
      Shop.countDocuments({ companyId }),
      // Product.countDocuments({ companyId }), // Add when Product model exists
      Distributor.countDocuments({ companyId }),
      // Route.countDocuments({ companyId }), // Add when Route model exists
      Order.countDocuments({ companyId }),
      Order.aggregate([
        { $match: { companyId, status: 'delivered' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      User.countDocuments({ companyId, status: 'active' }),
      Shop.countDocuments({ companyId, status: 'pending' })
    ]);

    // Get sales by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlySales = await Order.aggregate([
      {
        $match: {
          companyId,
          status: 'delivered',
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          total: { $sum: '$totalAmount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 6 }
    ]);

    return {
      users: {
        total: totalUsers,
        active: activeUsers,
        bookers: totalBookers
      },
      operations: {
        shops: totalShops,
        pendingShops: pendingShops[0]?.count || 0,
        products: totalProducts || 0,
        distributors: totalDistributors,
        routes: totalRoutes || 0
      },
      sales: {
        totalOrders,
        totalSales: totalSales[0]?.total || 0,
        averageOrderValue: totalSales[0]?.total / totalOrders || 0
      },
      monthlySales: monthlySales.map(item => ({
        month: `${item._id.year}-${item._id.month}`,
        sales: item.total,
        orders: item.count
      }))
    };
  } catch (error) {
    console.error('Get company stats data error:', error);
    return null;
  }
}

// async function getCompanyStats(companyId: any) {
//   return getCompanyStatsData(companyId.toString());
// }

export default {
  getAllCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
  activateCompany,
  deactivateCompany,
  suspendCompany,
  getCompanyStats
};