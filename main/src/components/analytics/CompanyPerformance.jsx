import React from 'react';
import { Building2, TrendingUp, Award, Users } from 'lucide-react';

export function CompanyPerformance({ dateRange }) {
  const performanceData = {
    topPerformers: [
      {
        rank: 1,
        name: 'Beta Enterprises',
        revenue: 185000,
        growth: 23.4,
        users: 120,
        bookers: 85,
        plan: 'Enterprise'
      },
      {
        rank: 2,
        name: 'Alpha Distributors',
        revenue: 152000,
        growth: 18.7,
        users: 89,
        bookers: 62,
        plan: 'Pro'
      },
      {
        rank: 3,
        name: 'Gamma Traders',
        revenue: 98000,
        growth: 15.2,
        users: 45,
        bookers: 28,
        plan: 'Pro'
      },
      {
        rank: 4,
        name: 'Delta Suppliers',
        revenue: 75000,
        growth: 12.8,
        users: 32,
        bookers: 18,
        plan: 'Basic'
      }
    ],
    metrics: {
      avgRevenue: 85600,
      avgGrowth: 17.5,
      activeRate: 94.2,
      retentionRate: 88.7
    }
  };

  return (
    <div className="space-y-6">
      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg. Revenue/Company</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">₹{performanceData.metrics.avgRevenue.toLocaleString()}</p>
              <p className="text-green-600 text-sm mt-1">Monthly average</p>
            </div>
            <div className="p-3 rounded-lg bg-green-100">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg. Growth Rate</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{performanceData.metrics.avgGrowth}%</p>
              <p className="text-green-600 text-sm mt-1">Positive trend</p>
            </div>
            <div className="p-3 rounded-lg bg-blue-100">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Rate</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{performanceData.metrics.activeRate}%</p>
              <p className="text-green-600 text-sm mt-1">Highly engaged</p>
            </div>
            <div className="p-3 rounded-lg bg-purple-100">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Retention Rate</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{performanceData.metrics.retentionRate}%</p>
              <p className="text-green-600 text-sm mt-1">Strong loyalty</p>
            </div>
            <div className="p-3 rounded-lg bg-orange-100">
              <Award className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Top Performing Companies */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold mb-4">Top Performing Companies</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rank</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plan</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Growth</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Users</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {performanceData.topPerformers.map((company) => (
                <tr key={company.rank} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      company.rank === 1 ? 'bg-yellow-100 text-yellow-800' :
                      company.rank === 2 ? 'bg-gray-100 text-gray-800' :
                      'bg-orange-100 text-orange-800'
                    }`}>
                      <span className="font-bold">{company.rank}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{company.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      company.plan === 'Enterprise' ? 'bg-yellow-100 text-yellow-800' :
                      company.plan === 'Pro' ? 'bg-purple-100 text-purple-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {company.plan}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    ₹{company.revenue.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center text-sm text-green-600">
                      <TrendingUp className="w-4 h-4 mr-1" />
                      +{company.growth}%
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div>Total: {company.users}</div>
                    <div className="text-gray-500">Bookers: {company.bookers}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Performance Chart Placeholder */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold mb-4">Company Performance Analytics</h3>
        <div className="h-80 bg-gradient-to-br from-orange-50 to-red-50 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <Award className="w-16 h-16 text-orange-400 mx-auto mb-4" />
            <p className="text-orange-600 font-semibold text-lg">Performance Analytics</p>
            <p className="text-orange-400">Company comparison and benchmarking</p>
          </div>
        </div>
      </div>
    </div>
  );
}