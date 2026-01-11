import Company from '../models/Company.model';
import User from '../models/User.model';
import Distributor from '../models/Distributor.model';
import Shop from '../models/Shop.model';
import Order from '../models/Order.model';

export class CompanyService {
  
  /**
   * GET COMPANY STATISTICS
   */
  static async getCompanyStats(companyId: string) {
    try {
      const [
        totalUsers,
        totalBookers,
        totalShops,
        totalDistributors,
        totalOrders,
        totalSales,
        activeUsers,
        pendingShops
      ] = await Promise.all([
        User.countDocuments({ companyId }),
        User.countDocuments({ companyId, role: 'tse' }),
        Shop.countDocuments({ companyId }),
        Distributor.countDocuments({ companyId }),
        Order.countDocuments({ companyId }),
        Order.aggregate([
          { $match: { companyId, status: 'delivered' } },
          { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]),
        User.countDocuments({ companyId, status: 'active' }),
        Shop.countDocuments({ companyId, status: 'pending' })
      ]);

      // Monthly sales trend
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
        success: true,
        data: {
          users: {
            total: totalUsers,
            active: activeUsers,
            bookers: totalBookers
          },
          operations: {
            shops: totalShops,
            pendingShops: pendingShops,
            distributors: totalDistributors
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
   * CHECK COMPANY LIMITS
   */
  static async checkCompanyLimits(companyId: string, resource: 'users' | 'bookers' | 'shops' | 'products') {
    try {
      const company = await Company.findById(companyId);
      
      if (!company) {
        throw new Error('Company not found');
      }

      const currentUsage = company.usage[resource];
      const limit = company.limits[resource];

      return {
        success: true,
        data: {
          current: currentUsage,
          limit,
          available: limit - currentUsage,
          percentage: (currentUsage / limit) * 100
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
   * UPDATE COMPANY USAGE
   */
  static async updateCompanyUsage(companyId: string, resource: 'users' | 'bookers' | 'shops' | 'products', delta: number) {
    try {
      const company = await Company.findById(companyId);
      
      if (!company) {
        throw new Error('Company not found');
      }

      const newUsage = company.usage[resource] + delta;
      
      if (newUsage < 0) {
        throw new Error('Usage cannot be negative');
      }

      if (newUsage > company.limits[resource]) {
        throw new Error(`Limit reached for ${resource}. Current: ${company.usage[resource]}, Limit: ${company.limits[resource]}`);
      }

      company.usage[resource] = newUsage;
      await company.save();

      return {
        success: true,
        data: {
          resource,
          newUsage,
          limit: company.limits[resource]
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
   * VALIDATE SUBSCRIPTION
   */
  static async validateSubscription(companyId: string) {
    try {
      const company = await Company.findById(companyId);
      
      if (!company) {
        throw new Error('Company not found');
      }

      const now = new Date();
      const isActive = company.status === 'active';
      const isSubscriptionActive = company.subscriptionStatus === 'active' || company.subscriptionStatus === 'trial';
      const isNotExpired = company.subscriptionEndDate ? company.subscriptionEndDate > now : true;

      return {
        success: true,
        data: {
          isActive: isActive && isSubscriptionActive && isNotExpired,
          status: company.status,
          subscriptionStatus: company.subscriptionStatus,
          subscriptionEndDate: company.subscriptionEndDate,
          isExpired: company.subscriptionEndDate ? company.subscriptionEndDate <= now : false,
          daysRemaining: company.subscriptionEndDate ? 
            Math.ceil((company.subscriptionEndDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : null
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export default CompanyService;