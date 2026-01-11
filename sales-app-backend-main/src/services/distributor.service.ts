import Distributor from '../models/Distributor.model';
import User from '../models/User.model';
import Route from '../models/Route.model';
import Order from '../models/Order.model';
import Product from '../models/Product.model';

export class DistributorService {
  
  /**
   * CREATE DISTRIBUTOR WITH VALIDATION
   */
  static async createDistributor(distributorData: any, companyId: string, userId: string) {
    try {
      // Generate distributor code
      const cityCode = distributorData.city.substring(0, 3).toUpperCase();
      const count = await Distributor.countDocuments({ companyId });
      const code = `${cityCode}-DIST-${String(count + 1).padStart(3, '0')}`;

      // Create distributor
      const distributor = await Distributor.create({
        ...distributorData,
        companyId,
        code,
        createdBy: userId,
        status: 'active'
      });

      return {
        success: true,
        data: distributor
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * ASSIGN KPO TO DISTRIBUTOR
   */
  static async assignKPO(distributorId: string, kpoId: string, companyId: string) {
    try {
      // Find distributor
      const distributor = await Distributor.findOne({ _id: distributorId, companyId });
      
      if (!distributor) {
        throw new Error('Distributor not found');
      }

      // Check if user exists and is KPO role
      const kpoUser = await User.findOne({ 
        _id: kpoId, 
        companyId, 
        role: 'kpo',
        status: 'active'
      });
      
      if (!kpoUser) {
        throw new Error('Active KPO user not found');
      }

      // Remove KPO from previous distributor
      if (distributor.assignedKPOId) {
        await Distributor.findOneAndUpdate(
          { assignedKPOId: distributor.assignedKPOId, _id: { $ne: distributorId } },
          { $unset: { assignedKPOId: 1 } }
        );
      }

      // Update distributor
      distributor.assignedKPOId = kpoId;
      await distributor.save();

      // Update KPO user
      kpoUser.assignedDistributorIds = [distributor._id];
      kpoUser.distributorId = distributor._id;
      await kpoUser.save();

      return {
        success: true,
        data: distributor
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * GET DISTRIBUTOR STATISTICS
   */
  static async getDistributorStats(distributorId: string) {
    try {
      const distributor = await Distributor.findById(distributorId);
      if (!distributor) {
        throw new Error('Distributor not found');
      }

      const [
        routeCount,
        shopCount,
        activeBookers,
        totalOrders,
        totalSales,
        thisMonthOrders,
        thisMonthSales,
        productCount,
        currentStockValue
      ] = await Promise.all([
        Route.countDocuments({ distributorId, status: 'active' }),
        // Shop count via routes
        Route.aggregate([
          { $match: { distributorId } },
          { $lookup: {
            from: 'shops',
            localField: '_id',
            foreignField: 'routeId',
            as: 'shops'
          }},
          { $unwind: '$shops' },
          { $match: { 'shops.status': 'active' } },
          { $group: { _id: null, count: { $sum: 1 } } }
        ]),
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
        ]),
        Product.countDocuments({ distributorId, status: 'active' }),
        Product.aggregate([
          { $match: { distributorId, status: 'active' } },
          { $group: {
            _id: null,
            total: { $sum: { $multiply: ['$currentStock', '$price'] } }
          }}
        ])
      ]);

      // Daily sales (last 7 days)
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
        success: true,
        data: {
          overview: {
            routes: routeCount,
            shops: shopCount[0]?.count || 0,
            activeBookers,
            products: productCount,
            totalOrders,
            totalSales: totalSales[0]?.total || 0,
            thisMonth: {
              orders: thisMonthOrders,
              sales: thisMonthSales[0]?.total || 0
            }
          },
          warehouse: {
            currentStockValue: currentStockValue[0]?.total || 0,
            warehouseCapacity: distributor.warehouseCapacity || 0,
            utilization: distributor.warehouseCapacity ? 
              Math.round((currentStockValue[0]?.total || 0) / distributor.warehouseCapacity * 100) : 0
          },
          financial: {
            creditLimit: distributor.creditLimit || 0,
            currentBalance: distributor.currentBalance || 0,
            availableCredit: (distributor.creditLimit || 0) - (distributor.currentBalance || 0)
          },
          performance: {
            dailySales: dailySales.map(item => ({
              date: item._id,
              sales: item.sales,
              orders: item.orders
            })),
            averageOrderValue: thisMonthOrders > 0 ? 
              (thisMonthSales[0]?.total || 0) / thisMonthOrders : 0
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
}

export default DistributorService;