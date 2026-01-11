import React from 'react';
import { Building2, Users, TrendingUp, CreditCard } from 'lucide-react';

const stats = [
  {
    title: 'Total Companies',
    value: '156',
    change: '+12%',
    trend: 'up',
    icon: Building2,
    color: 'purple'
  },
  {
    title: 'Active Users',
    value: '2,845',
    change: '+8%',
    trend: 'up',
    icon: Users,
    color: 'blue'
  },
  {
    title: 'Monthly Revenue',
    value: '₹4,82,000',
    change: '+23%',
    trend: 'up',
    icon: TrendingUp,
    color: 'green'
  },
  {
    title: 'Pending Renewals',
    value: '18',
    change: '-5%',
    trend: 'down',
    icon: CreditCard,
    color: 'orange'
  }
];

export function StatsGrid() {
  return (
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
  );
}