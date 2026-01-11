import Route from '../models/Route.model';
import Shop from '../models/Shop.model';
import User from '../models/User.model';
import Order from '../models/Order.model';
import Distributor from '../models/Distributor.model';

export class RouteService {
  
  /**
   * CREATE ROUTE WITH CODE GENERATION
   */
  static async createRoute(routeData: any, companyId: string, userId: string) {
    try {
      const { city, area, distributorId } = routeData;

      // Generate route code
      const cityCode = city.substring(0, 3).toUpperCase();
      const areaCode = area.substring(0, 3).toUpperCase();
      const count = await Route.countDocuments({ 
        companyId, 
        distributorId 
      });
      
      const routeCode = `${cityCode}-${areaCode}-${String(count + 1).padStart(3, '0')}`;

      // Create route
      const route = await Route.create({
        ...routeData,
        companyId,
        routeCode,
        createdBy: userId,
        status: 'active',
        shopsCount: 0,
        totalOrders: 0,
        totalSales: 0
      });

      // Update distributor routes count
      await Distributor.findByIdAndUpdate(
        distributorId,
        { $inc: { routesCount: 1 } }
      );

      return {
        success: true,
        data: route
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * ASSIGN BOOKER TO ROUTE
   */
  static async assignBooker(routeId: string, bookerId: string, companyId: string) {
    try {
      // Find route
      const route = await Route.findOne({ _id: routeId, companyId });
      
      if (!route) {
        throw new Error('Route not found');
      }

      // Check if user exists and is booker role
      const booker = await User.findOne({ 
        _id: bookerId, 
        companyId, 
        role: 'tse',
        status: 'active'
      });
      
      if (!booker) {
        throw new Error('Active booker (TSE) not found');
      }

      // Remove booker from previous route
      const previousRoute = await Route.findOneAndUpdate(
        { assignedBookerId: bookerId, _id: { $ne: routeId } },
        { $unset: { assignedBookerId: 1 } }
      );

      // Update route
      route.assignedBookerId = bookerId;
      
      // Update shops count
      const shopsCount = await Shop.countDocuments({ 
        routeId,
        status: 'active'
      });
      route.shopsCount = shopsCount;
      
      await route.save();

      // Update booker's assigned routes
      if (!booker.assignedRouteIds.includes(route._id)) {
        booker.assignedRouteIds.push(route._id);
        await booker.save();
      }

      return {
        success: true,
        data: route
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * GET ROUTE PERFORMANCE STATISTICS
   */
  static async getRoutePerformance(routeId: string, period: 'week' | 'month' | 'quarter' = 'month') {
    try {
      const route = await Route.findById(routeId);
      if (!route) {
        throw new Error('Route not found');
      }

      // Calculate date range
      const { startDate, endDate } = this.getDateRange(period);

      const [
        shopsCount,
        ordersData,
        dailyPerformance,
        shopPerformance
      ] = await Promise.all([
        // Active shops count
        Shop.countDocuments({ 
          routeId, 
          status: 'active' 
        }),
        
        // Orders data for period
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
              _id: null,
              totalOrders: { $sum: 1 },
              totalSales: { $sum: '$totalAmount' },
              totalItems: { $sum: '$totalItems' }
            }
          }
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
              sales: { $sum: '$totalAmount' }
            }
          },
          { $sort: { '_id': 1 } }
        ]),
        
        // Shop performance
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
              sales: { $sum: '$totalAmount' }
            }
          },
          { $sort: { sales: -1 } },
          { $limit: 5 }
        ])
      ]);

      // Populate shop names
      const shopPerformanceWithNames = await Promise.all(
        shopPerformance.map(async (shop) => {
          const shopDetails = await Shop.findById(shop._id)
            .select('shopName ownerName');
          return {
            shop: shopDetails,
            orders: shop.orders,
            sales: shop.sales
          };
        })
      );

      const ordersResult = ordersData[0] || {
        totalOrders: 0,
        totalSales: 0,
        totalItems: 0
      };

      // Calculate targets
      const dailyTarget = route.dailyTarget || 0;
      const daysInPeriod = this.getDaysInPeriod(period);
      const targetSales = dailyTarget * daysInPeriod;
      const achievement = targetSales > 0 ? 
        (ordersResult.totalSales / targetSales * 100) : 0;

      return {
        success: true,
        data: {
          overview: {
            shops: shopsCount,
            orders: ordersResult.totalOrders,
            sales: ordersResult.totalSales,
            averageOrderValue: ordersResult.totalOrders > 0 ? 
              ordersResult.totalSales / ordersResult.totalOrders : 0
          },
          performance: {
            period: {
              start: startDate,
              end: endDate,
              label: period
            },
            daily: dailyPerformance.map(day => ({
              date: day._id,
              orders: day.orders,
              sales: day.sales
            })),
            topShops: shopPerformanceWithNames
          },
          targets: {
            dailyTarget,
            periodTarget: targetSales,
            achievement: Math.round(achievement),
            status: achievement >= 100 ? 'achieved' : 
              achievement >= 80 ? 'good' : 
              achievement >= 60 ? 'average' : 'poor'
          }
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
   * ADD SHOP TO ROUTE
   */
  static async addShopToRoute(routeId: string, shopId: string, companyId: string) {
    try {
      // Find shop
      const shop = await Shop.findOne({ 
        _id: shopId, 
        companyId,
        status: 'active'
      });
      
      if (!shop) {
        throw new Error('Active shop not found');
      }

      // Remove from previous route if any
      if (shop.routeId && shop.routeId.toString() !== routeId) {
        await Route.findByIdAndUpdate(
          shop.routeId,
          { $inc: { shopsCount: -1 } }
        );
      }

      // Update shop
      shop.routeId = routeId;
      await shop.save();

      // Update route shops count
      const shopsCount = await Shop.countDocuments({ 
        routeId,
        status: 'active'
      });
      
      await Route.findByIdAndUpdate(
        routeId,
        { $set: { shopsCount } }
      );

      return {
        success: true,
        data: {
          shop: {
            _id: shop._id,
            shopName: shop.shopName
          },
          routeId,
          shopsCount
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
   * GET DATE RANGE
   */
  private static getDateRange(period: string) {
    const now = new Date();
    let startDate, endDate;
    
    switch (period) {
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
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    }
    
    return { startDate, endDate };
  }

  /**
   * GET DAYS IN PERIOD
   */
  private static getDaysInPeriod(period: string) {
    switch (period) {
      case 'week': return 7;
      case 'month': return 30;
      case 'quarter': return 90;
      default: return 30;
    }
  }
}

export default RouteService;