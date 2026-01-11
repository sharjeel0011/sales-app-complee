import React from 'react';
import { Users, TrendingUp, UserPlus } from 'lucide-react';

export function UserGrowth({ dateRange }) {
  const growthData = {
    totalUsers: 2845,
    growthRate: 8.3,
    newUsers: 215,
    byRole: [
      { role: 'Bookers', count: 1845, percentage: 64.8, color: 'bg-orange-500' },
      { role: 'Managers', count: 542, percentage: 19.0, color: 'bg-blue-500' },
      { role: 'Admins', count: 312, percentage: 11.0, color: 'bg-purple-500' },
      { role: 'Super Admins', count: 146, percentage: 5.2, color: 'bg-red-500' }
    ],
    monthlyGrowth: [
      { month: 'Jan', users: 2450, newUsers: 180 },
      { month: 'Feb', users: 2620, newUsers: 170 },
      { month: 'Mar', users: 2845, newUsers: 225 }
    ]
  };

  return (
    <div className="space-y-6">
      {/* Growth Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{growthData.totalUsers.toLocaleString()}</p>
              <p className="text-green-600 text-sm mt-1">+{growthData.growthRate}% growth</p>
            </div>
            <div className="p-3 rounded-lg bg-blue-100">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">New Users This Month</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{growthData.newUsers}</p>
              <p className="text-green-600 text-sm mt-1">Active acquisitions</p>
            </div>
            <div className="p-3 rounded-lg bg-green-100">
              <UserPlus className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Activation Rate</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">87.5%</p>
              <p className="text-green-600 text-sm mt-1">High engagement</p>
            </div>
            <div className="p-3 rounded-lg bg-purple-100">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* User Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Role-wise Distribution */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">Users by Role</h3>
          <div className="space-y-4">
            {growthData.byRole.map((role, index) => (
              <div key={index}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{role.role}</span>
                  <span>{role.count.toLocaleString()} ({role.percentage}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`${role.color} h-3 rounded-full`}
                    style={{ width: `${role.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Growth */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">Monthly User Growth</h3>
          <div className="space-y-4">
            {growthData.monthlyGrowth.map((month, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">{month.month}</span>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-800">{month.users.toLocaleString()} users</p>
                    <p className="text-xs text-green-600">+{month.newUsers} new</p>
                  </div>
                  <div className="w-24 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: `${(month.users / 3000) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Growth Chart Placeholder */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold mb-4">User Growth Analytics</h3>
        <div className="h-80 bg-gradient-to-br from-blue-50 to-green-50 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <TrendingUp className="w-16 h-16 text-blue-400 mx-auto mb-4" />
            <p className="text-blue-600 font-semibold text-lg">Growth Analytics</p>
            <p className="text-blue-400">User acquisition and retention charts</p>
          </div>
        </div>
      </div>
    </div>
  );
}