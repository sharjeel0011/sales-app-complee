import React from 'react';
import { DollarSign, TrendingUp, PieChart } from 'lucide-react';

export function RevenueCharts({ dateRange }) {
  const revenueData = {
    total: 842000,
    growth: 18.2,
    byPlan: [
      { plan: 'Basic', amount: 267180, percentage: 31.7, color: 'bg-gray-500' },
      { plan: 'Professional', amount: 415880, percentage: 49.4, color: 'bg-purple-500' },
      { plan: 'Enterprise', amount: 158940, percentage: 18.9, color: 'bg-yellow-500' }
    ],
    monthlyTrend: [
      { month: 'Jan', revenue: 720000 },
      { month: 'Feb', revenue: 785000 },
      { month: 'Mar', revenue: 842000 }
    ]
  };

  return (
    <div className="space-y-6">
      {/* Revenue Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">₹{revenueData.total.toLocaleString()}</p>
              <p className="text-green-600 text-sm mt-1">+{revenueData.growth}% growth</p>
            </div>
            <div className="p-3 rounded-lg bg-green-100">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg. Monthly Growth</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">+8.4%</p>
              <p className="text-green-600 text-sm mt-1">Consistent growth</p>
            </div>
            <div className="p-3 rounded-lg bg-blue-100">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Revenue Target</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">94%</p>
              <p className="text-green-600 text-sm mt-1">Ahead of schedule</p>
            </div>
            <div className="p-3 rounded-lg bg-purple-100">
              <PieChart className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Plan-wise Distribution */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">Revenue by Plan</h3>
          <div className="space-y-4">
            {revenueData.byPlan.map((plan, index) => (
              <div key={index}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{plan.plan}</span>
                  <span>₹{plan.amount.toLocaleString()} ({plan.percentage}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`${plan.color} h-3 rounded-full`}
                    style={{ width: `${plan.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Trend */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">Monthly Revenue Trend</h3>
          <div className="space-y-4">
            {revenueData.monthlyTrend.map((month, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">{month.month}</span>
                <div className="flex items-center space-x-3">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full"
                      style={{ width: `${(month.revenue / revenueData.total) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-800">
                    ₹{(month.revenue / 1000).toFixed(0)}K
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Revenue Chart Placeholder */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold mb-4">Detailed Revenue Analysis</h3>
        <div className="h-80 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <PieChart className="w-16 h-16 text-purple-400 mx-auto mb-4" />
            <p className="text-purple-600 font-semibold text-lg">Revenue Analytics</p>
            <p className="text-purple-400">Advanced charts and visualizations</p>
          </div>
        </div>
      </div>
    </div>
  );
}