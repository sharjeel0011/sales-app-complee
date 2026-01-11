import React, { useState } from 'react';
import { Bell, Mail, MessageCircle, AlertTriangle } from 'lucide-react';

export function NotificationSettings({ onChanges }) {
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    notifyNewCompany: true,
    notifyPayment: true,
    notifySystemAlert: true,
    lowBalanceAlert: true,
    dailySummary: false,
    weeklyReport: true,
    monthlyAnalytics: true
  });

  const handleChange = (key, value) => {
    setNotificationSettings(prev => ({ ...prev, [key]: value }));
    onChanges();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Notification Settings</h2>
        <p className="text-gray-600">Configure how you receive system notifications</p>
      </div>

      {/* Notification Channels */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center">
          <Bell className="w-5 h-5 mr-2 text-purple-600" />
          Notification Channels
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
            <input
              type="checkbox"
              checked={notificationSettings.emailNotifications}
              onChange={(e) => handleChange('emailNotifications', e.target.checked)}
              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <Mail className="w-5 h-5 ml-3 text-blue-600" />
            <span className="ml-2 text-sm font-medium text-gray-700">Email</span>
          </label>

          <label className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
            <input
              type="checkbox"
              checked={notificationSettings.pushNotifications}
              onChange={(e) => handleChange('pushNotifications', e.target.checked)}
              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <Bell className="w-5 h-5 ml-3 text-green-600" />
            <span className="ml-2 text-sm font-medium text-gray-700">Push</span>
          </label>

          <label className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
            <input
              type="checkbox"
              checked={notificationSettings.smsNotifications}
              onChange={(e) => handleChange('smsNotifications', e.target.checked)}
              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <MessageCircle className="w-5 h-5 ml-3 text-orange-600" />
            <span className="ml-2 text-sm font-medium text-gray-700">SMS</span>
          </label>
        </div>
      </div>

      {/* Event Notifications */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center mb-4">
          <AlertTriangle className="w-5 h-5 mr-2 text-orange-600" />
          Event Notifications
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={notificationSettings.notifyNewCompany}
              onChange={(e) => handleChange('notifyNewCompany', e.target.checked)}
              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <span className="ml-2 text-sm text-gray-700">New company registration</span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={notificationSettings.notifyPayment}
              onChange={(e) => handleChange('notifyPayment', e.target.checked)}
              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <span className="ml-2 text-sm text-gray-700">Payment received</span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={notificationSettings.notifySystemAlert}
              onChange={(e) => handleChange('notifySystemAlert', e.target.checked)}
              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <span className="ml-2 text-sm text-gray-700">System alerts</span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={notificationSettings.lowBalanceAlert}
              onChange={(e) => handleChange('lowBalanceAlert', e.target.checked)}
              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <span className="ml-2 text-sm text-gray-700">Low balance alerts</span>
          </label>
        </div>
      </div>

      {/* Report Notifications */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Report Notifications</h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={notificationSettings.dailySummary}
              onChange={(e) => handleChange('dailySummary', e.target.checked)}
              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <span className="ml-2 text-sm text-gray-700">Daily summary report</span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={notificationSettings.weeklyReport}
              onChange={(e) => handleChange('weeklyReport', e.target.checked)}
              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <span className="ml-2 text-sm text-gray-700">Weekly performance report</span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={notificationSettings.monthlyAnalytics}
              onChange={(e) => handleChange('monthlyAnalytics', e.target.checked)}
              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <span className="ml-2 text-sm text-gray-700">Monthly analytics report</span>
          </label>
        </div>
      </div>

      {/* Test Notifications */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Test Notifications</h3>
        <div className="flex flex-wrap gap-3">
          <button className="px-4 py-2 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200">
            Test Email
          </button>
          <button className="px-4 py-2 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200">
            Test Push
          </button>
          <button className="px-4 py-2 text-sm bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200">
            Test SMS
          </button>
        </div>
      </div>
    </div>
  );
}