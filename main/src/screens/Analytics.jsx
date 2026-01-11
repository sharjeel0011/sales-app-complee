import React, { useState } from 'react';
import { AnalyticsOverview } from '../components/analytics/AnalyticsOverview';
import { RevenueCharts } from '../components/analytics/RevenueCharts';
import { UserGrowth } from '../components/analytics/UserGrowth';
import { CompanyPerformance } from '../components/analytics/CompanyPerformance';
import { Download, Filter, Calendar } from 'lucide-react';

export function Analytics() {
  const [dateRange, setDateRange] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview');

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'revenue', label: 'Revenue' },
    { id: 'users', label: 'User Growth' },
    { id: 'performance', label: 'Company Performance' }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Analytics</h1>
          <p className="text-gray-600">System-wide performance insights and reports</p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex items-center space-x-3">
          {/* Date Range Filter */}
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last 1 year</option>
            </select>
          </div>

          <button className="flex items-center px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </button>

          <button className="flex items-center px-4 py-2 text-white bg-purple-600 rounded-lg hover:bg-purple-700">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm p-1">
        <div className="flex space-x-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-purple-100 text-purple-700'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="min-h-96">
        {activeTab === 'overview' && <AnalyticsOverview dateRange={dateRange} />}
        {activeTab === 'revenue' && <RevenueCharts dateRange={dateRange} />}
        {activeTab === 'users' && <UserGrowth dateRange={dateRange} />}
        {activeTab === 'performance' && <CompanyPerformance dateRange={dateRange} />}
      </div>
    </div>
  );
}