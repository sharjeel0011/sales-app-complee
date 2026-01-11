import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.model';
import SuperAdmin from '../models/SuperAdmin.model';
import Company from '../models/Company.model';

export class AuthService {
  
  /**
   * SUPER ADMIN LOGIN
   */
  static async superAdminLogin(email: string, password: string) {
    try {
      const superAdmin = await SuperAdmin.findOne({ email }).select('+password');
      
      if (!superAdmin) {
        throw new Error('Invalid credentials');
      }

      if (!superAdmin.isActive) {
        throw new Error('Account is deactivated');
      }

      const isPasswordValid = await superAdmin.comparePassword(password);
      if (!isPasswordValid) {
        throw new Error('Invalid credentials');
      }

      // Update last login
      superAdmin.lastLogin = new Date();
      await superAdmin.save();

      // Generate token
      const token = this.generateToken({
        id: superAdmin._id,
        role: superAdmin.role,
        email: superAdmin.email
      });

      // Remove sensitive data
      const adminData = superAdmin.toObject();
      delete adminData.password;
      delete adminData.twoFactorSecret;

      return {
        success: true,
        token,
        user: adminData
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * USER LOGIN (All roles except Super Admin)
   */
  static async userLogin(email: string, password: string, deviceId?: string) {
    try {
      const user = await User.findOne({ email })
        .select('+password')
        .populate('assignedDistributorIds', 'name city')
        .populate('assignedRouteIds', 'routeName routeCode');

      if (!user) {
        throw new Error('Invalid credentials');
      }

      if (user.status !== 'active') {
        throw new Error(`Account is ${user.status}`);
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new Error('Invalid credentials');
      }

      // Update device and last login
      if (deviceId) {
        user.deviceId = deviceId;
      }
      user.lastLogin = new Date();
      await user.save();

      // Generate token
      const token = this.generateToken({
        id: user._id,
        role: user.role,
        companyId: user.companyId,
        email: user.email
      });

      // Remove sensitive data
      const userData = user.toObject();
      delete userData.password;

      return {
        success: true,
        token,
        user: userData
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * COMPANY REGISTRATION
   */
  static async registerCompany(companyData: any) {
    try {
      const {
        name,
        adminName,
        adminEmail,
        phone,
        address,
        subscriptionPlan = 'free'
      } = companyData;

      // Check if company exists
      const existingCompany = await Company.findOne({
        $or: [{ name }, { adminEmail }]
      });

      if (existingCompany) {
        throw new Error('Company name or admin email already exists');
      }

      // Generate company code
      const code = `COMP${Date.now().toString().slice(-6)}`;

      // Create company
      const company = await Company.create({
        name,
        code,
        adminEmail,
        adminName,
        phone,
        address,
        subscriptionPlan,
        subscriptionStatus: 'trial',
        subscriptionStartDate: new Date(),
        subscriptionEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        limits: {
          users: 10,
          bookers: 5,
          shops: 50,
          products: 100
        },
        usage: {
          users: 1, // Company Admin
          bookers: 0,
          shops: 0,
          products: 0
        },
        status: 'active',
        isVerified: true
      });

      // Create admin password
      const defaultPassword = 'Admin@123';
      const hashedPassword = await bcrypt.hash(defaultPassword, 10);

      // Create company admin user
      const adminUser = await User.create({
        companyId: company._id,
        name: adminName,
        email: adminEmail,
        phone,
        password: hashedPassword,
        role: 'company_admin',
        permissions: this.getDefaultPermissions('company_admin'),
        status: 'active',
        isEmailVerified: true
      });

      // Update company usage
      company.usage.users = 1;
      await company.save();

      // Generate token for admin
      const token = this.generateToken({
        id: adminUser._id,
        role: adminUser.role,
        companyId: company._id,
        email: adminUser.email
      });

      return {
        success: true,
        company: {
          _id: company._id,
          name: company.name,
          code: company.code,
          subscriptionPlan: company.subscriptionPlan
        },
        admin: {
          _id: adminUser._id,
          email: adminUser.email
        },
        token,
        defaultPassword // Remove in production
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * CHANGE PASSWORD
   */
  static async changePassword(userId: string, currentPassword: string, newPassword: string) {
    try {
      const user = await User.findById(userId).select('+password');
      
      if (!user) {
        throw new Error('User not found');
      }

      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        throw new Error('Current password is incorrect');
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      user.password = hashedPassword;
      await user.save();

      return {
        success: true,
        message: 'Password changed successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * RESET PASSWORD (Admin action)
   */
  static async resetPassword(userId: string) {
    try {
      const user = await User.findById(userId);
      
      if (!user) {
        throw new Error('User not found');
      }

      const newPassword = `Pass@${Math.random().toString(36).slice(-8)}`;
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      user.password = hashedPassword;
      await user.save();

      return {
        success: true,
        newPassword // In production, send via email
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * REFRESH TOKEN
   */
  static async refreshToken(refreshToken: string) {
    try {
      const decoded = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_SECRET || 'refresh-secret-key'
      ) as any;

      const newAccessToken = this.generateToken({
        id: decoded.id,
        role: decoded.role,
        companyId: decoded.companyId,
        email: decoded.email
      });

      return {
        success: true,
        accessToken: newAccessToken
      };
    } catch (error) {
      return {
        success: false,
        error: 'Invalid refresh token'
      };
    }
  }

  /**
   * GENERATE JWT TOKEN
   */
  private static generateToken(payload: any) {
    return jwt.sign(
      payload,
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );
  }

  /**
   * GET DEFAULT PERMISSIONS FOR ROLE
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
}

export default AuthService;