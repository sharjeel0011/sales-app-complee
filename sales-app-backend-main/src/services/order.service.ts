import mongoose from 'mongoose';
import Order from '../models/Order.model';
import Product from '../models/Product.model';
import Shop from '../models/Shop.model';
import Route from '../models/Route.model';
import StockLog from '../models/StockLog.model';
import Distributor from '../models/Distributor.model';

export class OrderService {
  
  /**
   * VALIDATE AND CREATE ORDER
   */
  static async createOrder(orderData: any, companyId: string, userId: string) {
    try {
      const { shopId, routeId, items } = orderData;

      // 1. Validate shop
      const shop = await Shop.findOne({
        _id: shopId,
        companyId,
        routeId,
        status: 'active'
      });

      if (!shop) {
        throw new Error('Shop not found or not in the specified route');
      }

      // 2. Get route and distributor info
      const route = await Route.findById(routeId)
        .populate('distributorId', '_id');
      
      if (!route) {
        throw new Error('Route not found');
      }

      // 3. Validate and get items with details
      const itemsWithDetails = await this.validateAndGetItems(
        items, 
        route.distributorId?._id, 
        companyId
      );

      // 4. Calculate totals
      const { totalAmount, totalItems, processedItems } = this.calculateOrderTotals(itemsWithDetails);

      // 5. Generate order number
      const orderNumber = await this.generateOrderNumber(companyId);

      // 6. Create order
      const order = await Order.create({
        companyId,
        orderNumber,
        shopId,
        routeId,
        distributorId: route.distributorId?._id,
        bookerId: userId,
        items: processedItems,
        totalAmount,
        totalItems,
        status: 'pending',
        orderStatus: 'pending',
        paymentStatus: 'pending',
        deliveryStatus: 'pending',
        shopDetails: {
          shopName: shop.shopName,
          ownerName: shop.ownerName,
          phone: shop.phone,
          address: shop.address
        },
        notes: orderData.notes,
        deliveryInstructions: orderData.deliveryInstructions,
        expectedDeliveryDate: orderData.expectedDeliveryDate || 
          new Date(Date.now() + 24 * 60 * 60 * 1000) // Tomorrow
      });

      // 7. Update shop stats
      shop.totalOrders += 1;
      shop.lastOrderDate = new Date();
      await shop.save();

      // 8. Populate and return order
      const populatedOrder = await Order.findById(order._id)
        .populate('shopId', 'shopName ownerName')
        .populate('routeId', 'routeName')
        .populate('distributorId', 'name')
        .populate('items.productId', 'name sku price');

      return {
        success: true,
        data: populatedOrder
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * APPROVE ORDER (KPO)
   */
  static async approveOrder(orderId: string, companyId: string, userId: string, deliveryDate?: Date) {
    try {
      // 1. Find pending order
      const order = await Order.findOne({ 
        _id: orderId, 
        companyId,
        status: 'pending'
      })
        .populate('items.productId', 'name sku currentStock')
        .populate('distributorId', '_id');

      if (!order) {
        throw new Error('Pending order not found');
      }

      // 2. Check stock availability
      const stockCheck = await this.checkStockAvailability(
        order.items, 
        order.distributorId?._id
      );
      
      if (!stockCheck.allAvailable) {
        throw new Error(`Insufficient stock: ${stockCheck.unavailableItems.map(item => item.productName).join(', ')}`);
      }

      // 3. Update order status
      order.status = 'approved';
      order.orderStatus = 'confirmed';
      order.approvedBy = userId;
      order.approvedAt = new Date();
      order.deliveryDate = deliveryDate || new Date(Date.now() + 24 * 60 * 60 * 1000);
      
      await order.save();

      // 4. Reduce stock
      await this.reduceStock(order.items, order.distributorId?._id, userId, order._id);

      // 5. Update distributor stock value
      await this.updateDistributorStock(order.distributorId?._id, order.totalAmount, 'decrease');

      // 6. Return updated order
      const updatedOrder = await Order.findById(orderId)
        .populate('shopId', 'shopName ownerName')
        .populate('approvedBy', 'name')
        .populate('items.productId', 'name sku price');

      return {
        success: true,
        data: updatedOrder
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * VALIDATE ORDER ITEMS
   */
  private static async validateAndGetItems(items: any[], distributorId: any, companyId: string) {
    const validatedItems = [];
    
    for (const item of items) {
      if (!item.productId || !item.quantity || item.quantity <= 0) {
        throw new Error(`Invalid item: productId and quantity > 0 are required`);
      }

      // Get product details
      const product = await Product.findOne({
        _id: item.productId,
        distributorId,
        companyId,
        status: 'active'
      });

      if (!product) {
        throw new Error(`Product ${item.productId} not found or inactive`);
      }

      // Check minimum order quantity
      if (product.minimumOrderQuantity && item.quantity < product.minimumOrderQuantity) {
        throw new Error(`Product ${product.name} minimum order quantity is ${product.minimumOrderQuantity}`);
      }

      validatedItems.push({
        productId: product._id,
        name: product.name,
        sku: product.sku,
        quantity: item.quantity,
        price: item.price || product.sellingPrice || product.price,
        unit: product.unit,
        total: (item.quantity * (item.price || product.sellingPrice || product.price))
      });
    }
    
    return validatedItems;
  }

  /**
   * CALCULATE ORDER TOTALS
   */
  private static calculateOrderTotals(items: any[]) {
    let totalAmount = 0;
    let totalItems = 0;
    
    const processedItems = items.map(item => {
      totalAmount += item.total;
      totalItems += item.quantity;
      
      return {
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
        unit: item.unit,
        total: item.total
      };
    });
    
    return {
      totalAmount,
      totalItems,
      processedItems
    };
  }

  /**
   * CHECK STOCK AVAILABILITY
   */
  private static async checkStockAvailability(items: any[], distributorId: any) {
    const unavailableItems = [];
    
    for (const item of items) {
      const product = await Product.findOne({
        _id: item.productId,
        distributorId
      });
      
      if (!product || product.currentStock < item.quantity) {
        unavailableItems.push({
          productId: item.productId,
          productName: product?.name || 'Unknown',
          requested: item.quantity,
          available: product?.currentStock || 0,
          shortfall: item.quantity - (product?.currentStock || 0)
        });
      }
    }
    
    return {
      allAvailable: unavailableItems.length === 0,
      unavailableItems
    };
  }

  /**
   * REDUCE STOCK AFTER ORDER APPROVAL
   */
  private static async reduceStock(items: any[], distributorId: any, userId: any, orderId: any) {
    for (const item of items) {
      await Product.findOneAndUpdate(
        {
          _id: item.productId,
          distributorId
        },
        {
          $inc: { currentStock: -item.quantity },
          $set: { lastUpdatedBy: userId, lastUpdatedAt: new Date() }
        }
      );

      // Create stock log
      await this.createStockLog(
        item.productId,
        distributorId,
        'out',
        item.quantity,
        userId,
        'order',
        orderId,
        'Order approved'
      );
    }
  }

  /**
   * UPDATE DISTRIBUTOR STOCK VALUE
   */
  private static async updateDistributorStock(distributorId: any, amount: number, operation: 'increase' | 'decrease') {
    const update = operation === 'increase' ? 
      { $inc: { currentStockValue: amount } } : 
      { $inc: { currentStockValue: -amount } };
      
    await Distributor.findByIdAndUpdate(distributorId, update);
  }

  /**
   * CREATE STOCK LOG
   */
  private static async createStockLog(
    productId: any,
    distributorId: any,
    type: 'in' | 'out',
    quantity: number,
    userId: any,
    referenceType: string,
    referenceId: any,
    reason: string
  ) {
    const product = await Product.findById(productId);
    
    if (product) {
      const previousStock = product.currentStock;
      const newStock = type === 'out' ? previousStock - quantity : previousStock + quantity;
      
      await StockLog.create({
        companyId: product.companyId,
        productId: product._id,
        distributorId,
        transactionType: type,
        quantity,
        previousStock,
        newStock,
        referenceType,
        referenceId,
        performedBy: userId,
        reason
      });
    }
  }

  /**
   * GENERATE ORDER NUMBER
   */
  private static async generateOrderNumber(companyId: string): Promise<string> {
    const today = new Date();
    const year = today.getFullYear().toString().slice(-2);
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    
    const todaysOrderCount = await Order.countDocuments({
      companyId,
      createdAt: { $gte: startOfDay, $lt: endOfDay }
    });
    
    const sequence = (todaysOrderCount + 1).toString().padStart(4, '0');
    
    return `ORD${year}${month}${day}${sequence}`;
  }

  /**
   * GET ORDER STATISTICS
   */
  static async getOrderStats(companyId: string, filters: any = {}) {
    try {
      const { startDate, endDate, distributorId, routeId, bookerId } = filters;

      // Build match query
      const matchQuery: any = { companyId };
      
      if (startDate || endDate) {
        matchQuery.createdAt = {};
        if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
        if (endDate) matchQuery.createdAt.$lte = new Date(endDate);
      }
      
      if (distributorId) matchQuery.distributorId = distributorId;
      if (routeId) matchQuery.routeId = routeId;
      if (bookerId) matchQuery.bookerId = bookerId;

      // Get overall stats
      const stats = await Order.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalAmount: { $sum: '$totalAmount' },
            totalItems: { $sum: '$totalItems' },
            pendingOrders: { 
              $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
            },
            approvedOrders: { 
              $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] }
            },
            rejectedOrders: { 
              $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] }
            }
          }
        }
      ]);

      // Get daily trend
      const dailyTrend = await Order.aggregate([
        { $match: { ...matchQuery, status: 'approved' } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            orders: { $sum: 1 },
            amount: { $sum: '$totalAmount' }
          }
        },
        { $sort: { '_id': 1 } }
      ]);

      const result = stats[0] || {
        totalOrders: 0,
        totalAmount: 0,
        totalItems: 0,
        pendingOrders: 0,
        approvedOrders: 0,
        rejectedOrders: 0
      };

      result.averageOrderValue = result.totalOrders > 0 ? 
        result.totalAmount / result.totalOrders : 0;
      result.conversionRate = result.totalOrders > 0 ? 
        (result.approvedOrders / result.totalOrders * 100) : 0;

      return {
        success: true,
        data: {
          summary: result,
          trend: dailyTrend.map(day => ({
            date: day._id,
            orders: day.orders,
            sales: day.amount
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
}

export default OrderService;