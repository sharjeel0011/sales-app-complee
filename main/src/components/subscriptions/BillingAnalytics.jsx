import React from 'react';
import { TrendingUp, Users, CreditCard, DollarSign } from 'lucide-react';

const analytics = {
  revenue: {
    current: 452000,
    previous: 385000,
    growth: 17.4
  },
  activeSubscriptions: {
    current: 156,
    previous: 142,
    growth: 9.8
  },
  averageRevenue: {
    current: 2897,
    previous: 2711,
    growth: 6.8
  },
  renewalRate: {
    current: 94.2,
    previous: 92.1,
    growth: 2.1
  }
};

export function BillingAnalytics() {
  const stats = [
    {
      title: 'Monthly Revenue',
      value: `₹${(analytics.revenue.current / 1000).toFixed(0)}K`,
      change: `+${analytics.revenue.growth}%`,
      trend: 'up',
      icon: DollarSign,
      color: 'green'
    },
    {
      title: 'Active Subscriptions',
      value: analytics.activeSubscriptions.current.toString(),
      change: `+${analytics.activeSubscriptions.growth}%`,
      trend: 'up',
      icon: Users,
      color: 'blue'
    },
    {
      title: 'Avg. Revenue per Customer',
      value: `₹${analytics.averageRevenue.current}`,
      change: `+${analytics.averageRevenue.growth}%`,
      trend: 'up',
      icon: TrendingUp,
      color: 'purple'
    },
    {
      title: 'Renewal Rate',
      value: `${analytics.renewalRate.current}%`,
      change: `+${analytics.renewalRate.growth}%`,
      trend: 'up',
      icon: CreditCard,
      color: 'orange'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stat.value}</p>
                <p className={`text-sm mt-1 ${
                  stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.change} from last month
                </p>
              </div>
              <div className={`p-3 rounded-lg bg-${stat.color}-100`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Plan Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">Plan Distribution</h3>
          <div className="space-y-4">
            {[
              { plan: 'Basic', count: 89, color: 'bg-gray-500', percentage: 57 },
              { plan: 'Professional', count: 52, color: 'bg-purple-500', percentage: 33 },
              { plan: 'Enterprise', count: 15, color: 'bg-yellow-500', percentage: 10 }
            ].map((item, index) => (
              <div key={index}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{item.plan}</span>
                  <span>{item.count} companies ({item.percentage}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`${item.color} h-2 rounded-full`}
                    style={{ width: `${item.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue Chart Placeholder */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">Revenue Trend</h3>
          <div className="h-48 bg-gray-100 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">Revenue chart will be displayed here</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold mb-4">Recent Transactions</h3>
        <div className="space-y-3">
          {[
            { company: 'Alpha Distributors', plan: 'Pro', amount: '₹7,999', date: '2024-01-20', status: 'Success' },
            { company: 'Beta Enterprises', plan: 'Enterprise', amount: '₹19,999', date: '2024-01-19', status: 'Success' },
            { company: 'Gamma Traders', plan: 'Basic', amount: '₹2,999', date: '2024-01-18', status: 'Pending' },
            { company: 'Delta Suppliers', plan: 'Pro', amount: '₹7,999', date: '2024-01-17', status: 'Success' }
          ].map((transaction, index) => (
            <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
              <div>
                <p className="font-medium text-gray-800">{transaction.company}</p>
                <p className="text-sm text-gray-600">{transaction.plan} Plan</p>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-800">{transaction.amount}</p>
                <p className={`text-sm ${
                  transaction.status === 'Success' ? 'text-green-600' : 'text-orange-600'
                }`}>
                  {transaction.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}