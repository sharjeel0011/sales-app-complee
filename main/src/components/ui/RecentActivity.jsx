import React from 'react';
import { 
  UserPlus, 
  Building2, 
  CreditCard, 
  AlertTriangle,
  CheckCircle2 
} from 'lucide-react';

export function RecentActivity() {
  const activities = [
    {
      id: 1,
      type: 'company_signup',
      title: 'New Company Registered',
      description: 'Alpha Distributors signed up for Pro plan',
      icon: Building2,
      iconColor: 'text-green-600',
      iconBg: 'bg-green-100',
      time: '2 hours ago',
      status: 'success'
    },
    {
      id: 2,
      type: 'user_added',
      title: 'New User Added',
      description: '5 new bookers added by Beta Enterprises',
      icon: UserPlus,
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-100',
      time: '4 hours ago',
      status: 'info'
    },
    {
      id: 3,
      type: 'payment_received',
      title: 'Payment Received',
      description: 'Gamma Traders paid ₹15,000 for quarterly subscription',
      icon: CreditCard,
      iconColor: 'text-purple-600',
      iconBg: 'bg-purple-100',
      time: '1 day ago',
      status: 'success'
    },
    {
      id: 4,
      type: 'subscription_expiry',
      title: 'Subscription Expiring',
      description: 'Delta Suppliers subscription ends in 3 days',
      icon: AlertTriangle,
      iconColor: 'text-orange-600',
      iconBg: 'bg-orange-100',
      time: '2 days ago',
      status: 'warning'
    },
    {
      id: 5,
      type: 'plan_upgrade',
      title: 'Plan Upgraded',
      description: 'Epsilon Mart upgraded from Basic to Pro plan',
      icon: CheckCircle2,
      iconColor: 'text-green-600',
      iconBg: 'bg-green-100',
      time: '3 days ago',
      status: 'success'
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'success': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-orange-600 bg-orange-100';
      case 'info': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800">Recent Activity</h3>
        <button className="text-sm text-purple-600 hover:text-purple-700 font-medium">
          View All
        </button>
      </div>

      <div className="space-y-4">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
            {/* Icon */}
            <div className={`p-2 rounded-lg ${activity.iconBg}`}>
              <activity.icon className={`w-4 h-4 ${activity.iconColor}`} />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-800">{activity.title}</p>
                  <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(activity.status)}`}>
                  {activity.status}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-2">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State (if no activities) */}
      {activities.length === 0 && (
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Building2 className="w-6 h-6 text-gray-400" />
          </div>
          <p className="text-gray-500 text-sm">No recent activity</p>
          <p className="text-gray-400 text-xs mt-1">System activities will appear here</p>
        </div>
      )}
    </div>
  );
}