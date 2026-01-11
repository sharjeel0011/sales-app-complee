// src/services/attendance.service.ts - Complete Example

import Attendance from '../models/Attendance.model';
import User from '../models/User.model';
import Order from '../models/Order.model';
import Shop from '../models/Shop.model';

export class AttendanceService {
  
  /**
   * CHECK IN WITH GPS VALIDATION
   */
  static async checkIn(
    userId: string,
    companyId: string,
    location: { lat: number; lng: number },
    deviceId?: string,
    notes?: string
  ) {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Check if already checked in today
      const existingAttendance = await Attendance.findOne({
        userId,
        companyId,
        date: { $gte: today }
      });

      if (existingAttendance) {
        throw new Error('Already checked in today');
      }

      // Validate location (optional - if shop/route assignment exists)
      const user = await User.findById(userId);
      if (user?.assignedRouteIds?.length > 0) {
        // Can add route boundary validation here
        const isValidLocation = await this.validateLocationForRoute(
          location,
          user.assignedRouteIds[0]
        );
        
        if (!isValidLocation) {
          throw new Error('Check-in location is not within assigned route');
        }
      }

      // Create attendance record
      const attendance = await Attendance.create({
        companyId,
        userId,
        date: new Date(),
        checkIn: new Date(),
        locationIn: location,
        deviceId,
        notes,
        status: 'checked_in'
      });

      // Update user's last attendance
      await User.findByIdAndUpdate(userId, {
        $set: { lastAttendance: attendance._id }
      });

      return {
        success: true,
        data: attendance,
        message: 'Checked in successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * CHECK OUT WITH VISIT SUMMARY
   */
  static async checkOut(
    userId: string,
    companyId: string,
    location: { lat: number; lng: number },
    notes?: string
  ) {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Find today's attendance
      const attendance = await Attendance.findOne({
        userId,
        companyId,
        date: { $gte: today }
      });

      if (!attendance) {
        throw new Error('No check-in found for today');
      }

      if (attendance.checkOut) {
        throw new Error('Already checked out today');
      }

      // Calculate work hours
      const checkOutTime = new Date();
      const workHours = this.calculateWorkHours(attendance.checkIn, checkOutTime);

      // Get today's orders for performance summary
      const todayOrders = await Order.find({
        companyId,
        bookerId: userId,
        createdAt: { $gte: today }
      });

      // Get shops visited today
      const shopsVisited = await Shop.find({
        companyId,
        _id: { $in: todayOrders.map(order => order.shopId) }
      }).select('shopName');

      // Update attendance
      attendance.checkOut = checkOutTime;
      attendance.locationOut = location;
      attendance.workHours = workHours;
      attendance.shopsVisited = shopsVisited.length;
      attendance.ordersCreated = todayOrders.length;
      attendance.totalSales = todayOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
      attendance.notes = notes || attendance.notes;
      attendance.status = 'checked_out';
      
      await attendance.save();

      return {
        success: true,
        data: attendance,
        summary: {
          workHours,
          shopsVisited: shopsVisited.length,
          ordersCreated: todayOrders.length,
          totalSales: attendance.totalSales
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
   * GET ATTENDANCE SUMMARY FOR USER
   */
  static async getUserAttendanceSummary(
    userId: string,
    companyId: string,
    period: 'week' | 'month' | 'quarter' = 'month'
  ) {
    try {
      const { startDate, endDate } = this.getDateRange(period);

      const attendanceRecords = await Attendance.find({
        userId,
        companyId,
        date: { $gte: startDate, $lte: endDate }
      }).sort({ date: -1 });

      // Calculate summary
      const summary = {
        totalDays: attendanceRecords.length,
        presentDays: attendanceRecords.filter(a => a.status === 'checked_out').length,
        averageWorkHours: 0,
        totalShopsVisited: 0,
        totalOrdersCreated: 0,
        totalSales: 0,
        attendancePercentage: 0
      };

      attendanceRecords.forEach(record => {
        summary.totalShopsVisited += record.shopsVisited || 0;
        summary.totalOrdersCreated += record.ordersCreated || 0;
        summary.totalSales += record.totalSales || 0;
        summary.averageWorkHours += record.workHours || 0;
      });

      if (summary.totalDays > 0) {
        summary.averageWorkHours = summary.averageWorkHours / summary.totalDays;
        
        // Calculate working days in period
        const workingDays = this.getWorkingDays(startDate, endDate);
        summary.attendancePercentage = (summary.presentDays / workingDays) * 100;
      }

      // Get performance trend
      const weeklyTrend = await this.getWeeklyTrend(userId, companyId, startDate);

      return {
        success: true,
        data: {
          summary,
          records: attendanceRecords,
          trend: weeklyTrend,
          period: {
            start: startDate,
            end: endDate,
            label: period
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
   * GET TEAM ATTENDANCE (For Managers)
   */
  static async getTeamAttendance(
    managerId: string,
    companyId: string,
    date: Date
  ) {
    try {
      // Get manager's assigned distributors
      const manager = await User.findById(managerId);
      const distributorIds = manager?.assignedDistributorIds || [];

      // Get all bookers under these distributors
      const bookers = await User.find({
        companyId,
        role: 'tse',
        assignedDistributorIds: { $in: distributorIds },
        status: 'active'
      }).select('_id name phone');

      const bookerIds = bookers.map(b => b._id);

      // Get attendance for all bookers for the date
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);

      const attendanceRecords = await Attendance.find({
        userId: { $in: bookerIds },
        companyId,
        date: { $gte: startDate, $lte: endDate }
      }).populate('userId', 'name phone');

      // Create attendance map
      const attendanceMap = new Map();
      attendanceRecords.forEach(record => {
        attendanceMap.set(record.userId._id.toString(), record);
      });

      // Prepare response with all bookers
      const teamAttendance = bookers.map(booker => {
        const attendance = attendanceMap.get(booker._id.toString());
        return {
          booker: {
            _id: booker._id,
            name: booker.name,
            phone: booker.phone
          },
          attendance: attendance || null,
          status: attendance ? attendance.status : 'absent'
        };
      });

      // Calculate team summary
      const summary = {
        totalTeamMembers: bookers.length,
        present: teamAttendance.filter(t => t.status === 'checked_out').length,
        checkedIn: teamAttendance.filter(t => t.status === 'checked_in').length,
        absent: teamAttendance.filter(t => t.status === 'absent').length,
        attendancePercentage: (teamAttendance.filter(t => t.status !== 'absent').length / bookers.length) * 100
      };

      return {
        success: true,
        data: {
          date,
          summary,
          teamAttendance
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
   * VALIDATE GPS LOCATION FOR ROUTE
   */
  private static async validateLocationForRoute(
    location: { lat: number; lng: number },
    routeId: string
  ): Promise<boolean> {
    // Implementation depends on how you store route boundaries
    // Could be polygon coordinates or radius from center
    
    // For now, return true (implement based on your requirements)
    return true;
  }

  /**
   * CALCULATE WORK HOURS
   */
  private static calculateWorkHours(checkIn: Date, checkOut: Date): number {
    const diffMs = checkOut.getTime() - checkIn.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);
    return parseFloat(diffHours.toFixed(2));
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
   * GET WORKING DAYS (Excluding weekends)
   */
  private static getWorkingDays(startDate: Date, endDate: Date): number {
    let count = 0;
    const current = new Date(startDate);
    
    while (current <= endDate) {
      const day = current.getDay();
      if (day !== 0 && day !== 6) { // Not Sunday (0) or Saturday (6)
        count++;
      }
      current.setDate(current.getDate() + 1);
    }
    
    return count;
  }

  /**
   * GET WEEKLY TREND
   */
  private static async getWeeklyTrend(
    userId: string,
    companyId: string,
    startDate: Date
  ) {
    const weeklyData = [];
    const current = new Date(startDate);
    
    for (let i = 0; i < 4; i++) { // Last 4 weeks
      const weekStart = new Date(current);
      weekStart.setDate(current.getDate() - (i * 7));
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      
      const attendance = await Attendance.find({
        userId,
        companyId,
        date: { $gte: weekStart, $lte: weekEnd }
      });
      
      weeklyData.push({
        week: `Week ${i + 1}`,
        start: weekStart,
        end: weekEnd,
        presentDays: attendance.filter(a => a.status === 'checked_out').length,
        totalSales: attendance.reduce((sum, a) => sum + (a.totalSales || 0), 0),
        averageWorkHours: attendance.length > 0 ? 
          attendance.reduce((sum, a) => sum + (a.workHours || 0), 0) / attendance.length : 0
      });
    }
    
    return weeklyData.reverse(); // Oldest to newest
  }
}

export default AttendanceService;