import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import User from '../models/User.model';
import Company from '../models/Company.model';
import Distributor from '../models/Distributor.model';
import Route from '../models/Route.model';

/**
 * 👥 GET ALL USERS
 */
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const {
      page = 1,
      limit = 20,
      role,
      status,
      city,
      distributorId,
      search,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    // Build query
    const query: any = { companyId };

    if (role) query.role = role;
    if (status) query.status = status;
    if (city) query.city = city;
    if (distributorId) query.assignedDistributorIds = distributorId;
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    // Apply access scope filters
    const { filterByAccess } = await import('../middleware/accessControl.middleware');
    const accessFilter = filterByAccess(req, 'user');
    Object.assign(query, accessFilter);

    // Pagination
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Execute query
    const users = await User.find(query)
      .populate('assignedDistributorIds', 'name code city')
      .populate('assignedRouteIds', 'routeName routeCode')
      .populate('managerId', 'name email')
      .sort({ [sortBy as string]: order === 'desc' ? -1 : 1 })
      .skip(skip)
      .limit(parseInt(limit as string))
      .select('-password -__v');

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit as string)),
      currentPage: parseInt(page as string),
      data: users
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching users'
    });
  }
};

/**
 * 👤 GET USER BY ID
 */
export const getUserById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    const user = await User.findOne({ _id: id, companyId })
      .populate('assignedDistributorIds', 'name code city')
      .populate('assignedRouteIds', 'routeName routeCode area')
      .populate('managerId', 'name email phone')
      .select('-password -__v');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check access permission
    const currentUser = req.user;
    if (currentUser.role !== 'company_admin' && currentUser.role !== 'super_admin') {
      // Manager can only see users in their assigned distributors
      if (currentUser.role === 'manager') {
        const userDistributors = user.assignedDistributorIds.map((d: any) => d._id.toString());
        const hasAccess = userDistributors.some((distId: string) => 
          currentUser.assignedDistributorIds?.includes(distId)
        );
        
        if (!hasAccess) {
          return res.status(403).json({
            success: false,
            message: 'Access denied to view this user'
          });
        }
      }
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching user'
    });
  }
};

/**
 * ➕ CREATE USER
 */
export const createUser = async (req: Request, res: Response) => {
  try {
    const { companyId, user: currentUser } = req;
    const userData = req.body;

    // Check company user limit
    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    if (company.usage.users >= company.limits.users) {
      return res.status(400).json({
        success: false,
        message: `User limit reached (${company.limits.users}). Upgrade plan to add more users.`
      });
    }

    // Check email uniqueness
    const existingUser = await User.findOne({ 
      companyId, 
      email: userData.email 
    });
    
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists in this company'
      });
    }

    // Set default permissions based on role
    const defaultPermissions = getDefaultPermissions(userData.role);
    userData.permissions = { ...defaultPermissions, ...userData.permissions };

    // Set company ID
    userData.companyId = companyId;

    // Hash password
    const defaultPassword = userData.password || 'Password@123';
    userData.password = await bcrypt.hash(defaultPassword, 10);

    // Create user
    const user = await User.create(userData);

    // Update company usage
    company.usage.users += 1;
    
    // Update booker count if role is booker
    if (userData.role === 'tse') {
      company.usage.bookers += 1;
    }
    
    await company.save();

    // Send response without password
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        user: userResponse,
        defaultPassword: userData.password ? undefined : 'Password@123'
      }
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating user'
    });
  }
};

/**
 * ✏️ UPDATE USER
 */
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId, user: currentUser } = req;
    const updates = req.body;

    // Find user
    const user = await User.findOne({ _id: id, companyId });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check permissions
    if (currentUser.role !== 'company_admin' && currentUser.role !== 'super_admin') {
      // Managers can only update users in their assigned distributors
      if (currentUser.role === 'manager') {
        const userDistributors = user.assignedDistributorIds.map((d: any) => d.toString());
        const hasAccess = userDistributors.some((distId: string) => 
          currentUser.assignedDistributorIds?.includes(distId)
        );
        
        if (!hasAccess) {
          return res.status(403).json({
            success: false,
            message: 'Access denied to update this user'
          });
        }
      }
    }

    // Prevent changing email (it's unique identifier)
    if (updates.email && updates.email !== user.email) {
      const emailExists = await User.findOne({ 
        companyId, 
        email: updates.email 
      });
      
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: 'Email already exists'
        });
      }
    }

    // Remove non-updatable fields
    delete updates._id;
    delete updates.companyId;
    delete updates.password; // Use separate endpoint for password change
    delete updates.createdAt;
    delete updates.updatedAt;

    // Update user
    Object.assign(user, updates);
    await user.save();

    const updatedUser = await User.findById(id)
      .select('-password -__v')
      .populate('assignedDistributorIds', 'name code')
      .populate('assignedRouteIds', 'routeName');

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: updatedUser
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating user'
    });
  }
};

/**
 * 🗑️ DELETE USER
 */
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    // Check if user exists
    const user = await User.findOne({ _id: id, companyId });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Don't allow deleting yourself
    if (req.user?.id === id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    // Soft delete
    user.status = 'inactive';
    await user.save();

    // Update company usage
    const company = await Company.findById(companyId);
    if (company) {
      company.usage.users = Math.max(0, company.usage.users - 1);
      
      if (user.role === 'tse') {
        company.usage.bookers = Math.max(0, company.usage.bookers - 1);
      }
      
      await company.save();
    }

    res.status(200).json({
      success: true,
      message: 'User deactivated successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting user'
    });
  }
};

/**
 * 🟢 ACTIVATE USER
 */
export const activateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    const user = await User.findOneAndUpdate(
      { _id: id, companyId },
      { $set: { status: 'active' } },
      { new: true }
    ).select('-password -__v');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'User activated successfully',
      data: user
    });
  } catch (error) {
    console.error('Activate user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error activating user'
    });
  }
};

/**
 * 🔴 DEACTIVATE USER
 */
export const deactivateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    const user = await User.findOneAndUpdate(
      { _id: id, companyId },
      { $set: { status: 'inactive' } },
      { new: true }
    ).select('-password -__v');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'User deactivated successfully',
      data: user
    });
  } catch (error) {
    console.error('Deactivate user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deactivating user'
    });
  }
};

/**
 * ⚠️ SUSPEND USER
 */
export const suspendUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;
    const { reason } = req.body;

    const user = await User.findOneAndUpdate(
      { _id: id, companyId },
      { $set: { status: 'suspended' } },
      { new: true }
    ).select('-password -__v');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      message: `User suspended${reason ? `: ${reason}` : ''}`,
      data: user
    });
  } catch (error) {
    console.error('Suspend user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error suspending user'
    });
  }
};

/**
 * 🔑 RESET USER PASSWORD
 */
export const resetUserPassword = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;

    const user = await User.findOne({ _id: id, companyId });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Generate new password
    const newPassword = `Pass@${Math.random().toString(36).slice(-8)}`;
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    user.password = hashedPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successfully',
      data: {
        newPassword // In production, send via email
      }
    });
  } catch (error) {
    console.error('Reset user password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error resetting password'
    });
  }
};

/**
 * 🏢 ASSIGN DISTRIBUTOR TO USER
 */
export const assignDistributorToUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;
    const { distributorIds } = req.body;

    if (!distributorIds || !Array.isArray(distributorIds)) {
      return res.status(400).json({
        success: false,
        message: 'distributorIds array is required'
      });
    }

    // Find user
    const user = await User.findOne({ _id: id, companyId });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify all distributors belong to the same company
    const distributors = await Distributor.find({
      _id: { $in: distributorIds },
      companyId
    });

    if (distributors.length !== distributorIds.length) {
      return res.status(400).json({
        success: false,
        message: 'Some distributors not found or belong to different company'
      });
    }

    // Assign distributors
    user.assignedDistributorIds = distributorIds;
    
    // For KPO role, assign first distributor as primary
    if (user.role === 'kpo' && distributorIds.length > 0) {
      user.distributorId = distributorIds[0];
    }
    
    await user.save();

    // Update distributors with assigned user
    await Promise.all(
      distributorIds.map(async (distId) => {
        const distributor = await Distributor.findById(distId);
        if (distributor) {
          if (user.role === 'kpo') {
            distributor.assignedKPOId = user._id;
          } else if (user.role === 'manager') {
            if (!distributor.assignedManagerIds.includes(user._id)) {
              distributor.assignedManagerIds.push(user._id);
            }
          }
          await distributor.save();
        }
      })
    );

    const updatedUser = await User.findById(id)
      .select('-password -__v')
      .populate('assignedDistributorIds', 'name code city');

    res.status(200).json({
      success: true,
      message: 'Distributors assigned successfully',
      data: updatedUser
    });
  } catch (error) {
    console.error('Assign distributor error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error assigning distributors'
    });
  }
};

/**
 * 🛣️ ASSIGN ROUTE TO USER
 */
export const assignRouteToUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;
    const { routeIds } = req.body;

    if (!routeIds || !Array.isArray(routeIds)) {
      return res.status(400).json({
        success: false,
        message: 'routeIds array is required'
      });
    }

    // Find user
    const user = await User.findOne({ _id: id, companyId });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user role can have routes
    if (!['tse', 'route_supervisor'].includes(user.role)) {
      return res.status(400).json({
        success: false,
        message: `User with role ${user.role} cannot be assigned routes`
      });
    }

    // Verify all routes belong to the same company
    const routes = await Route.find({
      _id: { $in: routeIds },
      companyId
    });

    if (routes.length !== routeIds.length) {
      return res.status(400).json({
        success: false,
        message: 'Some routes not found or belong to different company'
      });
    }

    // Assign routes
    user.assignedRouteIds = routeIds;
    await user.save();

    // Update routes with assigned user
    await Promise.all(
      routeIds.map(async (routeId) => {
        const route = await Route.findById(routeId);
        if (route) {
          if (user.role === 'tse') {
            route.assignedBookerId = user._id;
          } else if (user.role === 'route_supervisor') {
            route.assignedSupervisorId = user._id;
          }
          await route.save();
        }
      })
    );

    const updatedUser = await User.findById(id)
      .select('-password -__v')
      .populate('assignedRouteIds', 'routeName routeCode area');

    res.status(200).json({
      success: true,
      message: 'Routes assigned successfully',
      data: updatedUser
    });
  } catch (error) {
    console.error('Assign route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error assigning routes'
    });
  }
};

/**
 * 👥 GET USERS BY ROLE
 */
export const getUsersByRole = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const { role } = req.params;

    const users = await User.find({ companyId, role })
      .select('name email phone role status assignedDistributorIds assignedRouteIds')
      .populate('assignedDistributorIds', 'name')
      .populate('assignedRouteIds', 'routeName');

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Get users by role error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching users by role'
    });
  }
};

/**
 * 🏙️ GET USERS BY CITY
 */
export const getUsersByCity = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const { city } = req.params;

    const users = await User.find({ companyId, city })
      .select('name email role status assignedDistributorIds')
      .populate('assignedDistributorIds', 'name');

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Get users by city error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching users by city'
    });
  }
};

/**
 * 🏢 GET USERS BY DISTRIBUTOR
 */
export const getUsersByDistributor = async (req: Request, res: Response) => {
  try {
    const { companyId } = req;
    const { distributorId } = req.params;

    const users = await User.find({
      companyId,
      assignedDistributorIds: distributorId
    })
      .select('name email role status')
      .sort('role');

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Get users by distributor error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching users by distributor'
    });
  }
};

// 🔧 HELPER FUNCTIONS

function getDefaultPermissions(role: string): any {
  const basePermissions = {
    viewOrders: false,
    createOrder: false,
    updateOrder: false,
    deleteOrder: false,
    approveOrder: false,
    viewProducts: false,
    createProduct: false,
    updateProduct: false,
    deleteProduct: false,
    viewShops: false,
    createShop: false,
    updateShop: false,
    deleteShop: false,
    approveShop: false,
    viewStock: false,
    updateStock: false,
    viewUsers: false,
    createUser: false,
    updateUser: false,
    deleteUser: false,
    viewReports: false,
    exportReports: false,
    viewSettings: false,
    updateSettings: false
  };

  switch (role) {
    case 'company_admin':
      return {
        ...basePermissions,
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
      };

    case 'city_coordinator':
      return {
        ...basePermissions,
        viewOrders: true,
        viewProducts: true,
        viewShops: true,
        approveShop: true,
        viewStock: true,
        viewUsers: true,
        createUser: true,
        updateUser: true,
        viewReports: true,
        viewSettings: true
      };

    case 'manager':
      return {
        ...basePermissions,
        viewOrders: true,
        createOrder: true,
        updateOrder: true,
        viewProducts: true,
        viewShops: true,
        approveShop: true,
        viewStock: true,
        viewUsers: true,
        viewReports: true
      };

    case 'kpo':
      return {
        ...basePermissions,
        viewOrders: true,
        approveOrder: true,
        viewProducts: true,
        viewStock: true,
        updateStock: true,
        viewReports: true
      };

    case 'route_supervisor':
      return {
        ...basePermissions,
        viewOrders: true,
        viewShops: true,
        viewReports: true
      };

    case 'tse':
      return {
        ...basePermissions,
        viewOrders: true,
        createOrder: true,
        viewProducts: true,
        viewShops: true,
        createShop: true,
        viewReports: true
      };

    default:
      return basePermissions;
  }
}

export default {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  activateUser,
  deactivateUser,
  suspendUser,
  resetUserPassword,
  assignDistributorToUser,
  assignRouteToUser,
  getUsersByRole,
  getUsersByCity,
  getUsersByDistributor
};