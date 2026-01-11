import StockLog from '../models/StockLog.model';
import Product from '../models/Product.model';

export class StockService {
  
  /**
   * GET STOCK MOVEMENT SUMMARY
   */
  static async getStockMovementSummary(companyId: string, filters: any = {}) {
    try {
      const { startDate, endDate, distributorId, productId, transactionType } = filters;

      const matchQuery: any = { companyId };
      
      if (startDate || endDate) {
        matchQuery.createdAt = {};
        if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
        if (endDate) matchQuery.createdAt.$lte = new Date(endDate);
      }
      
      if (distributorId) matchQuery.distributorId = distributorId;
      if (productId) matchQuery.productId = productId;
      if (transactionType) matchQuery.transactionType = transactionType;

      // Get summary by type
      const summary = await StockLog.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: '$transactionType',
            count: { $sum: 1 },
            totalQuantity: { $sum: '$quantity' },
            products: { $addToSet: '$productId' }
          }
        }
      ]);

      // Get top products by movement
      const topProducts = await StockLog.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: '$productId',
            totalMovement: { $sum: '$quantity' },
            inCount: { 
              $sum: { $cond: [{ $eq: ['$transactionType', 'in'] }, 1, 0] }
            },
            outCount: { 
              $sum: { $cond: [{ $eq: ['$transactionType', 'out'] }, 1, 0] }
            }
          }
        },
        { $sort: { totalMovement: -1 } },
        { $limit: 10 }
      ]);

      // Populate product names
      const topProductsWithNames = await Promise.all(
        topProducts.map(async (item) => {
          const product = await Product.findById(item._id)
            .select('name sku');
          return {
            product,
            totalMovement: item.totalMovement,
            inCount: item.inCount,
            outCount: item.outCount
          };
        })
      );

      // Calculate net movement
      const netMovement = summary.reduce((net, item) => {
        if (item._id === 'in') return net + item.totalQuantity;
        if (item._id === 'out') return net - item.totalQuantity;
        return net;
      }, 0);

      return {
        success: true,
        data: {
          summary: summary.reduce((acc, item) => {
            acc[item._id] = {
              count: item.count,
              quantity: item.totalQuantity,
              products: item.products.length
            };
            return acc;
          }, {} as Record<string, any>),
          netMovement,
          topProducts: topProductsWithNames,
          period: {
            start: startDate,
            end: endDate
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
   * STOCK RECONCILIATION
   */
  static async reconcileStock(productId: string, physicalCount: number, userId: string, notes?: string) {
    try {
      const product = await Product.findById(productId);
      
      if (!product) {
        throw new Error('Product not found');
      }

      const systemStock = product.currentStock;
      const difference = physicalCount - systemStock;

      let transactionType: 'in' | 'out' | 'adjustment' = 'adjustment';
      let reason = 'Stock reconciliation';
      
      if (difference > 0) {
        transactionType = 'in';
        reason = `Stock reconciliation - Found ${difference} extra units`;
      } else if (difference < 0) {
        transactionType = 'out';
        reason = `Stock reconciliation - Missing ${Math.abs(difference)} units`;
      }

      // If no difference, just create a log
      if (difference !== 0) {
        await StockLog.create({
          companyId: product.companyId,
          productId: product._id,
          distributorId: product.distributorId,
          transactionType,
          quantity: Math.abs(difference),
          previousStock: systemStock,
          newStock: physicalCount,
          referenceType: 'reconciliation',
          performedBy: userId,
          reason: notes || reason
        });

        // Update product stock
        product.currentStock = physicalCount;
        product.lastStockUpdate = new Date();
        product.lastUpdatedBy = userId;
        await product.save();
      }

      return {
        success: true,
        data: {
          productId,
          systemStock,
          physicalCount,
          difference,
          reconciled: difference !== 0,
          timestamp: new Date()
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
   * GET STOCK ALERTS
   */
  static async getStockAlerts(companyId: string) {
    try {
      // Low stock alerts
      const lowStockProducts = await Product.find({
        companyId,
        currentStock: { $lt: 10 },
        status: 'active'
      })
        .populate('distributorId', 'name')
        .select('name sku currentStock minimumStock distributorId')
        .sort('currentStock');

      // Out of stock alerts
      const outOfStockProducts = await Product.find({
        companyId,
        currentStock: 0,
        status: 'active'
      })
        .populate('distributorId', 'name')
        .select('name sku distributorId lastStockUpdate');

      // Expiring stock alerts (if you have expiry dates)
      const expiringStockProducts = await Product.find({
        companyId,
        expiryDate: { $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }, // Next 7 days
        status: 'active'
      })
        .select('name sku expiryDate currentStock')
        .sort('expiryDate');

      return {
        success: true,
        data: {
          lowStock: {
            count: lowStockProducts.length,
            products: lowStockProducts
          },
          outOfStock: {
            count: outOfStockProducts.length,
            products: outOfStockProducts
          },
          expiring: {
            count: expiringStockProducts.length,
            products: expiringStockProducts
          },
          totalAlerts: lowStockProducts.length + outOfStockProducts.length + expiringStockProducts.length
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

export default StockService;