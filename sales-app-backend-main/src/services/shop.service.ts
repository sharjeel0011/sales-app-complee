import Shop from "../models/Shop.model";
import Route from "../models/Route.model";
import User from "../models/User.model";
import Order from "../models/Order.model";

export class ShopService {

  /**
   * CREATE SHOP WITH VALIDATIONS
   */
  static async createShop(
    companyId: string,
    data: {
      shopName: string;
      ownerName?: string;
      phone?: string;
      address?: string;
      city?: string;
      routeId?: string;
      location?: { lat: number; lng: number };
      shopType?: "general" | "kirana" | "medical" | "other";
    }
  ) {
    try {
      // Check duplicate shop (same name + route)
      const exists = await Shop.findOne({
        companyId,
        shopName: data.shopName,
        routeId: data.routeId,
      });

      if (exists) throw new Error("Shop already exists on this route");

      // Validate route
      if (data.routeId) {
        const route = await Route.findById(data.routeId);
        if (!route) throw new Error("Invalid route");
      }

      const shop = await Shop.create({
        companyId,
        shopName: data.shopName,
        ownerName: data.ownerName,
        phone: data.phone,
        address: data.address,
        city: data.city,
        routeId: data.routeId,
        geoLocation: data.location,
        shopType: data.shopType || "general",
        status: "active",
      });

      return { success: true, data: shop };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * UPDATE SHOP DETAILS
   */
  static async updateShop(
    shopId: string,
    companyId: string,
    data: any
  ) {
    try {
      const shop = await Shop.findOneAndUpdate(
        { _id: shopId, companyId },
        data,
        { new: true }
      );

      if (!shop) throw new Error("Shop not found");

      return { success: true, data: shop };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * DELETE / ARCHIVE SHOP
   */
  static async deleteShop(shopId: string, companyId: string) {
    try {
      const shop = await Shop.findOneAndUpdate(
        { _id: shopId, companyId },
        { status: "inactive" },
        { new: true }
      );

      if (!shop) throw new Error("Shop not found");

      return { success: true, message: "Shop deleted successfully" };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * LIST SHOPS FOR COMPANY
   */
  static async getCompanyShops(companyId: string, city?: string) {
    try {
      const filter: any = { companyId, status: "active" };
      if (city) filter.city = city;

      const shops = await Shop.find(filter).populate("routeId", "routeName");

      return { success: true, data: shops };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * GET SHOPS ASSIGNED TO TSE / BOOKER
   */
  static async getBookerShops(userId: string, companyId: string) {
    try {
      const user = await User.findById(userId);

      if (!user?.bookerData?.routeId)
        throw new Error("Booker has no route assigned");

      const shops = await Shop.find({
        companyId,
        routeId: user.bookerData.routeId,
        status: "active",
      });

      return { success: true, data: shops };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * SHOP VISIT RECORDING (WHEN BOOKER VISITS SHOP)
   */
  static async recordVisit(
    userId: string,
    companyId: string,
    shopId: string,
    location: { lat: number; lng: number }
  ) {
    try {
      const shop = await Shop.findOne({
        _id: shopId,
        companyId,
      });

      if (!shop) throw new Error("Shop not found");

      const user = await User.findById(userId);
      if (!user) throw new Error("Invalid user");

      // Validate if shop belongs to user's route
      if (user.bookerData?.routeId?.toString() !== shop.routeId?.toString()) {
        throw new Error("You cannot visit shops outside your route");
      }

      // Save last visit
      shop.lastVisit = new Date();
      shop.lastVisitLocation = location;
      shop.totalVisits = (shop.totalVisits || 0) + 1;

      await shop.save();

      return {
        success: true,
        message: "Shop visit recorded",
        data: {
          shopId,
          date: shop.lastVisit,
          location,
        },
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * GET SHOP PERFORMANCE — ORDERS, VISITS, SALES SUMMARY
   */
  static async getShopPerformance(
    shopId: string,
    companyId: string,
    period: "week" | "month" | "quarter" = "month"
  ) {
    try {
      const shop = await Shop.findOne({
        _id: shopId,
        companyId,
      });

      if (!shop) throw new Error("Shop not found");

      // Date range
      const { startDate, endDate } = this.getDateRange(period);

      // Orders summary
      const orders = await Order.find({
        shopId,
        companyId,
        createdAt: { $gte: startDate, $lte: endDate },
      });

      const summary = {
        totalOrders: orders.length,
        totalSales: orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
        averageOrderValue:
          orders.length > 0
            ? orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0) /
              orders.length
            : 0,

        firstOrderDate: orders[orders.length - 1]?.createdAt || null,
        lastOrderDate: orders[0]?.createdAt || null,
      };

      return {
        success: true,
        data: {
          shop,
          summary,
          orders,
          period: { startDate, endDate },
        },
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * GET ROUTE-WISE SHOPS FOR MANAGER/KPO
   */
  static async getRouteShops(routeId: string, companyId: string) {
    try {
      const shops = await Shop.find({
        routeId,
        companyId,
        status: "active",
      });

      return { success: true, data: shops };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * SEARCH SHOPS (NAME, PHONE, CITY)
   */
  static async searchShops(companyId: string, query: string) {
    try {
      const shops = await Shop.find({
        companyId,
        $or: [
          { shopName: { $regex: query, $options: "i" } },
          { phone: { $regex: query, $options: "i" } },
          { city: { $regex: query, $options: "i" } },
        ],
      });

      return { success: true, data: shops };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * DATE RANGE CALCULATION
   */
  private static getDateRange(period: string) {
    const now = new Date();
    let startDate: Date, endDate: Date;

    switch (period) {
      case "week":
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 7);
        endDate = now;
        break;
      case "month":
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        break;
      case "quarter":
        const q = Math.floor(now.getMonth() / 3);
        startDate = new Date(now.getFullYear(), q * 3, 1);
        endDate = new Date(now.getFullYear(), q * 3 + 3, 0);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    }

    return { startDate, endDate };
  }
}

export default ShopService;
