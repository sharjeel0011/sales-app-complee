import React, { useState } from 'react';
import { PlansGrid } from '../components/subscriptions/PlansGrid';
import { BillingAnalytics } from '../components/subscriptions/BillingAnalytics';
import { Plus, Settings } from 'lucide-react';

export function Subscriptions() {
  const [activeTab, setActiveTab] = useState('plans');

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Subscriptions</h1>
          <p className="text-gray-600">Manage subscription plans and billing</p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex items-center space-x-3">
          <button className="flex items-center px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            <Settings className="w-4 h-4 mr-2" />
            Configure
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm p-1">
        <div className="flex space-x-1">
          {['plans', 'analytics', 'settings'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'bg-purple-100 text-purple-700'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              {tab === 'plans' && 'Subscription Plans'}
              {tab === 'analytics' && 'Billing Analytics'}
              {tab === 'settings' && 'Payment Settings'}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="min-h-96">
        {activeTab === 'plans' && <PlansGrid />}
        {activeTab === 'analytics' && <BillingAnalytics />}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <Settings className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Payment Settings</h3>
            <p className="text-gray-600">Configure payment gateways and billing preferences</p>
          </div>
        )}
      </div>
    </div>
  );
}