import React from 'react';
import { TrendingUp, Users, Building2, CreditCard, DollarSign } from 'lucide-react';

export function AnalyticsOverview({ dateRange }) {
  const overviewStats = [
    {
      title: 'Total Revenue',
      value: '₹8,42,000',
      change: '+18.2%',
      trend: 'up',
      icon: DollarSign,
      color: 'green',
      description: `Revenue for ${dateRange}`
    },
    {
      title: 'Active Companies',
      value: '156',
      change: '+12.5%',
      trend: 'up',
      icon: Building2,
      color: 'blue',
      description: 'Currently active'
    },
    {
      title: 'Total Users',
      value: '2,845',
      change: '+8.3%',
      trend: 'up',
      icon: Users,
      color: 'purple',
      description: 'Across all companies'
    },
    {
      title: 'Avg. Revenue/Company',
      value: '₹5,397',
      change: '+6.1%',
      trend: 'up',
      icon: CreditCard,
      color: 'orange',
      description: 'Monthly average'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {overviewStats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stat.value}</p>
                <p className={`text-sm mt-1 ${
                  stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.change} from previous period
                </p>
                <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
              </div>
              <div className={`p-3 rounded-lg bg-${stat.color}-100`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Revenue Trend</h3>
            <span className="text-sm text-gray-500">{dateRange}</span>
          </div>
          <div className="h-64 bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <TrendingUp className="w-12 h-12 text-purple-400 mx-auto mb-2" />
              <p className="text-purple-600 font-semibold">Revenue Chart</p>
              <p className="text-purple-400 text-sm">Visualization will be implemented</p>
            </div>
          </div>
        </div>

        {/* User Growth Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">User Growth</h3>
            <span className="text-sm text-gray-500">{dateRange}</span>
          </div>
          <div className="h-64 bg-gradient-to-br from-green-50 to-blue-50 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <Users className="w-12 h-12 text-green-400 mx-auto mb-2" />
              <p className="text-green-600 font-semibold">Growth Chart</p>
              <p className="text-green-400 text-sm">User acquisition trends</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Insights */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold mb-4">Quick Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { metric: 'Conversion Rate', value: '4.2%', trend: 'up' },
            { metric: 'Churn Rate', value: '1.8%', trend: 'down' },
            { metric: 'Customer Lifetime Value', value: '₹64,200', trend: 'up' },
            { metric: 'Monthly Recurring Revenue', value: '₹285K', trend: 'up' },
            { metric: 'Active Subscriptions', value: '142', trend: 'up' },
            { metric: 'Trial Conversions', value: '28%', trend: 'up' }
          ].map((insight, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <p className="text-sm text-gray-600">{insight.metric}</p>
              <div className="flex items-center justify-between mt-2">
                <p className="text-lg font-semibold text-gray-800">{insight.value}</p>
                <span className={`text-sm ${
                  insight.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {insight.trend === 'up' ? '↗' : '↘'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}