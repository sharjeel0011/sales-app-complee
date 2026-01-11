import Product from '../models/Product.model';
import StockLog from '../models/StockLog.model';
import Order from '../models/Order.model';
import Distributor from '../models/Distributor.model';

export class ProductService {
  
  /**
   * CREATE PRODUCT WITH INITIAL STOCK
   */
  static async createProduct(productData: any, companyId: string, userId: string) {
    try {
      // Check SKU uniqueness
      const existingProduct = await Product.findOne({
        companyId,
        sku: productData.sku
      });

      if (existingProduct) {
        throw new Error('SKU already exists in this company');
      }

      // Create product
      const product = await Product.create({
        ...productData,
        companyId,
        createdBy: userId,
        currentStock: productData.initialStock || 0,
        status: 'active'
      });

      // Create stock log for initial stock
      if (productData.initialStock && productData.initialStock > 0) {
        await StockLog.create({
          companyId,
          productId: product._id,
          distributorId: product.distributorId,
          transactionType: 'in',
          quantity: productData.initialStock,
          previousStock: 0,
          newStock: productData.initialStock,
          referenceType: 'manual',
          performedBy: userId,
          reason: 'Initial stock'
        });
      }

      return {
        success: true,
        data: product
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * UPDATE PRODUCT STOCK
   */
  static async updateStock(
    productId: string, 
    quantity: number, 
    transactionType: 'in' | 'out' | 'adjustment',
    reason: string,
    userId: string,
    referenceType?: string,
    referenceId?: string
  ) {
    try {
      const product = await Product.findById(productId);
      
      if (!product) {
        throw new Error('Product not found');
      }

      // Validate for out transactions
      if (transactionType === 'out' && product.currentStock < quantity) {
        throw new Error(`Insufficient stock. Available: ${product.currentStock}, Requested: ${quantity}`);
      }

      const previousStock = product.currentStock;
      let newStock = previousStock;

      // Calculate new stock
      switch (transactionType) {
        case 'in':
          newStock = previousStock + quantity;
          break;
        case 'out':
          newStock = previousStock - quantity;
          break;
        case 'adjustment':
          newStock = quantity;
          break;
      }

      // Update product
      product.currentStock = newStock;
      product.lastStockUpdate = new Date();
      product.lastUpdatedBy = userId;
      await product.save();

      // Create stock log
      const stockLog = await StockLog.create({
        companyId: product.companyId,
        productId: product._id,
        distributorId: product.distributorId,
        transactionType,
        quantity: transactionType === 'adjustment' ? Math.abs(newStock - previousStock) : quantity,
        previousStock,
        newStock,
        referenceType: referenceType || 'manual',
        referenceId,
        performedBy: userId,
        reason
      });

      // Update distributor stock value
      if (product.price) {
        const amountChange = quantity * product.price;
        const updateAmount = transactionType === 'in' ? amountChange : -amountChange;
        
        await Distributor.findByIdAndUpdate(
          product.distributorId,
          { $inc: { currentStockValue: updateAmount } }
        );
      }

      return {
        success: true,
        data: {
          product: {
            _id: product._id,
            name: product.name,
            sku: product.sku,
            previousStock,
            newStock,
            change: newStock - previousStock
          },
          transaction: stockLog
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
   * GET PRODUCT STATISTICS
   */
  static async getProductStats(productId: string) {
    try {
      const product = await Product.findById(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      // Get sales data (last 6 months)
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      const [salesData, stockLogs] = await Promise.all([
        // Sales data
        Order.aggregate([
          {
            $match: {
              'items.productId': product._id,
              status: 'approved',
              createdAt: { $gte: sixMonthsAgo }
            }
          },
          { $unwind: '$items' },
          {
            $match: {
              'items.productId': product._id
            }
          },
          {
            $group: {
              _id: {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' }
              },
              quantity: { $sum: '$items.quantity' },
              amount: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
            }
          },
          { $sort: { '_id.year': 1, '_id.month': 1 } },
          { $limit: 6 }
        ]),

        // Stock movements (last 30 days)
        StockLog.find({
          productId,
          createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        })
          .sort({ createdAt: -1 })
          .limit(10)
      ]);

      // Calculate stock days
      const stockDays = await this.calculateStockDays(productId);

      return {
        success: true,
        data: {
          product: {
            _id: product._id,
            name: product.name,
            sku: product.sku,
            currentStock: product.currentStock,
            minimumStock: product.minimumStock,
            stockDays,
            status: this.getStockStatus(product.currentStock, product.minimumStock)
          },
          sales: {
            monthly: salesData.map(item => ({
              month: `${item._id.year}-${item._id.month}`,
              quantity: item.quantity,
              amount: item.amount
            })),
            trend: this.calculateSalesTrend(salesData)
          },
          stockMovements: stockLogs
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
   * CHECK LOW STOCK PRODUCTS
   */
  static async getLowStockProducts(companyId: string, threshold: number = 10) {
    try {
      const lowStockProducts = await Product.find({
        companyId,
        currentStock: { $lt: threshold },
        status: 'active'
      })
        .populate('distributorId', 'name code')
        .sort('currentStock');

      // Group by distributor
      const groupedByDistributor = lowStockProducts.reduce((acc, product) => {
        const distributorName = product.distributorId?.name || 'Unknown';
        if (!acc[distributorName]) {
          acc[distributorName] = [];
        }
        acc[distributorName].push(product);
        return acc;
      }, {} as Record<string, any[]>);

      return {
        success: true,
        data: {
          count: lowStockProducts.length,
          threshold,
          products: lowStockProducts,
          groupedByDistributor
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
   * CALCULATE STOCK DAYS
   */
  private static async calculateStockDays(productId: string) {
    try {
      // Get average daily sales (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const dailySales = await Order.aggregate([
        {
          $match: {
            'items.productId': productId,
            status: 'approved',
            createdAt: { $gte: thirtyDaysAgo }
          }
        },
        { $unwind: '$items' },
        {
          $match: {
            'items.productId': productId
          }
        },
        {
          $group: {
            _id: null,
            totalSold: { $sum: '$items.quantity' },
            days: { $addToSet: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } } }
          }
        }
      ]);

      if (dailySales.length === 0 || dailySales[0].days.length === 0) {
        return 0;
      }

      const totalSold = dailySales[0].totalSold;
      const activeDays = dailySales[0].days.length;
      const averageDailySales = totalSold / activeDays;

      // Get current stock
      const product = await Product.findById(productId);
      const currentStock = product?.currentStock || 0;

      if (averageDailySales <= 0) {
        return currentStock > 0 ? 999 : 0;
      }

      return Math.floor(currentStock / averageDailySales);
    } catch (error) {
      return 0;
    }
  }

  /**
   * GET STOCK STATUS
   */
  private static getStockStatus(currentStock: number, minimumStock: number = 10) {
    if (currentStock === 0) return 'out_of_stock';
    if (currentStock < minimumStock) return 'low_stock';
    if (currentStock < minimumStock * 2) return 'warning';
    return 'healthy';
  }

  /**
   * CALCULATE SALES TREND
   */
  private static calculateSalesTrend(salesData: any[]) {
    if (salesData.length < 2) return 'stable';
    
    const recent = salesData.slice(-2);
    const current = recent[1]?.quantity || 0;
    const previous = recent[0]?.quantity || 0;
    
    if (previous === 0) return current > 0 ? 'increasing' : 'stable';
    
    const change = ((current - previous) / previous) * 100;
    
    if (change > 20) return 'increasing';
    if (change < -20) return 'decreasing';
    return 'stable';
  }
}

export default ProductService;