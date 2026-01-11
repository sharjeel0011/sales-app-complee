import type bcrypt from 'bcryptjs';
import User from '../models/User.model';
import Company from '../models/Company.model';
import Distributor from '../models/Distributor.model';
import Route from '../models/Route.model';

export class UserService {
  
  /**
   * CREATE USER WITH PERMISSIONS
   */
  static async createUser(userData: any, companyId: string, currentUser: any) {
    try {
      // Check company limits
      const company = await Company.findById(companyId);
      if (!company) {
        throw new Error('Company not found');
      }

      if (company.usage.users >= company.limits.users) {
        throw new Error(`User limit reached (${company.limits.users}). Upgrade plan to add more users.`);
      }

      // Check email uniqueness
      const existingUser = await User.findOne({ 
        companyId, 
        email: userData.email 
      });
      
      if (existingUser) {
        throw new Error('Email already exists in this company');
      }

      // Set default permissions
      const defaultPermissions = this.getDefaultPermissions(userData.role);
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

      // Remove password from response
      const userResponse = user.toObject();
      delete userResponse.password;

      return {
        success: true,
        data: {
          user: userResponse,
          defaultPassword: userData.password ? undefined : 'Password@123'
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * ASSIGN DISTRIBUTOR TO USER
   */
  static async assignDistributor(userId: string, distributorIds: string[], companyId: string) {
    try {
      // Find user
      const user = await User.findOne({ _id: userId, companyId });
      
      if (!user) {
        throw new Error('User not found');
      }

      // Verify all distributors belong to the same company
      const distributors = await Distributor.find({
        _id: { $in: distributorIds },
        companyId
      });

      if (distributors.length !== distributorIds.length) {
        throw new Error('Some distributors not found or belong to different company');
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

      const updatedUser = await User.findById(userId)
        .populate('assignedDistributorIds', 'name code city');

      return {
        success: true,
        data: updatedUser
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * ASSIGN ROUTE TO USER
   */
  static async assignRoute(userId: string, routeIds: string[], companyId: string) {
    try {
      // Find user
      const user = await User.findOne({ _id: userId, companyId });
      
      if (!user) {
        throw new Error('User not found');
      }

      // Check if user role can have routes
      if (!['tse', 'route_supervisor'].includes(user.role)) {
        throw new Error(`User with role ${user.role} cannot be assigned routes`);
      }

      // Verify all routes belong to the same company
      const routes = await Route.find({
        _id: { $in: routeIds },
        companyId
      });

      if (routes.length !== routeIds.length) {
        throw new Error('Some routes not found or belong to different company');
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

      const updatedUser = await User.findById(userId)
        .populate('assignedRouteIds', 'routeName routeCode area');

      return {
        success: true,
        data: updatedUser
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * GET USER ACCESS SCOPE
   */
  static async getUserAccessScope(user: any) {
    try {
      const accessScope: any = {};

      switch (user.role) {
        case 'company_admin':
          accessScope.cities = ['all'];
          accessScope.distributorIds = ['all'];
          accessScope.routeIds = ['all'];
          break;

        case 'city_coordinator':
          if (user.assignedCity) {
            const distributorIds = await this.getDistributorIdsByCity(user.companyId, user.assignedCity);
            const routeIds = await this.getRouteIdsByDistributors(distributorIds);

            accessScope.cities = [user.assignedCity];
            accessScope.distributorIds = distributorIds;
            accessScope.routeIds = routeIds;
          }
          break;

        case 'manager':
        case 'kpo':
          if (user.assignedDistributorIds && user.assignedDistributorIds.length > 0) {
            const distributorIds = user.assignedDistributorIds.map((id: any) => id.toString());
            const routeIds = await this.getRouteIdsByDistributors(distributorIds);
            const cities = await this.getCitiesByDistributors(distributorIds);

            accessScope.cities = cities;
            accessScope.distributorIds = distributorIds;
            accessScope.routeIds = routeIds;
          }
          break;

        case 'route_supervisor':
        case 'tse':
          if (user.assignedRouteIds && user.assignedRouteIds.length > 0) {
            const routeIds = user.assignedRouteIds.map((id: any) => id.toString());
            const distributorIds = await this.getDistributorIdsByRoutes(routeIds);
            const cities = await this.getCitiesByDistributors(distributorIds);

            accessScope.cities = cities;
            accessScope.distributorIds = distributorIds;
            accessScope.routeIds = routeIds;
          }
          break;
      }

      return {
        success: true,
        data: accessScope
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * GET DEFAULT PERMISSIONS
   */
  private static getDefaultPermissions(role: string) {
    const permissions: any = {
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
        Object.keys(permissions).forEach(key => {
          permissions[key] = true;
        });
        break;

      case 'city_coordinator':
        permissions.viewOrders = true;
        permissions.viewProducts = true;
        permissions.viewShops = true;
        permissions.approveShop = true;
        permissions.viewStock = true;
        permissions.viewUsers = true;
        permissions.createUser = true;
        permissions.updateUser = true;
        permissions.viewReports = true;
        permissions.viewSettings = true;
        break;

      case 'manager':
        permissions.viewOrders = true;
        permissions.createOrder = true;
        permissions.updateOrder = true;
        permissions.viewProducts = true;
        permissions.viewShops = true;
        permissions.approveShop = true;
        permissions.viewStock = true;
        permissions.viewUsers = true;
        permissions.viewReports = true;
        break;

      case 'kpo':
        permissions.viewOrders = true;
        permissions.approveOrder = true;
        permissions.viewProducts = true;
        permissions.viewStock = true;
        permissions.updateStock = true;
        permissions.viewReports = true;
        break;

      case 'route_supervisor':
        permissions.viewOrders = true;
        permissions.viewShops = true;
        permissions.viewReports = true;
        break;

      case 'tse':
        permissions.viewOrders = true;
        permissions.createOrder = true;
        permissions.viewProducts = true;
        permissions.viewShops = true;
        permissions.createShop = true;
        permissions.viewReports = true;
        break;
    }

    return permissions;
  }

  /**
   * HELPER: Get distributor IDs by city
   */
  private static async getDistributorIdsByCity(companyId: string, city: string) {
    const distributors = await Distributor.find({ 
      companyId, 
      city,
      status: 'active'
    }).select('_id');
    
    return distributors.map(d => d._id.toString());
  }

  /**
   * HELPER: Get route IDs by distributors
   */
  private static async getRouteIdsByDistributors(distributorIds: string[]) {
    const routes = await Route.find({
      distributorId: { $in: distributorIds },
      status: 'active'
    }).select('_id');
    
    return routes.map(r => r._id.toString());
  }

  /**
   * HELPER: Get cities by distributors
   */
  private static async getCitiesByDistributors(distributorIds: string[]) {
    const distributors = await Distributor.find({
      _id: { $in: distributorIds }
    }).select('city');
    
    const cities = [...new Set(distributors.map(d => d.city))];
    return cities;
  }

  /**
   * HELPER: Get distributor IDs by routes
   */
  private static async getDistributorIdsByRoutes(routeIds: string[]) {
    const routes = await Route.find({
      _id: { $in: routeIds }
    }).select('distributorId');
    
    const distributorIds = [...new Set(routes.map(r => r.distributorId.toString()))];
    return distributorIds;
  }
}

export default UserService;