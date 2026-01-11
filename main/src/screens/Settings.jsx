import React, { useState } from 'react';
import { GeneralSettings } from '../components/settings/GeneralSettings';
import { PaymentSettings } from '../components/settings/PaymentSettings';
import { SecuritySettings } from '../components/settings/SecuritySettings';
import { NotificationSettings } from '../components/settings/NotificationSettings';
import { SystemSettings } from '../components/settings/SystemSettings';
import { Save, Download, Upload } from 'lucide-react';

export function Settings() {
  const [activeTab, setActiveTab] = useState('general');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const tabs = [
    { id: 'general', label: 'General', icon: '⚙️' },
    { id: 'payment', label: 'Payment', icon: '💳' },
    { id: 'security', label: 'Security', icon: '🔒' },
    { id: 'notifications', label: 'Notifications', icon: '🔔' },
    { id: 'system', label: 'System', icon: '🖥️' }
  ];

  const handleSave = () => {
    // Save settings logic
    setHasUnsavedChanges(false);
    // Show success message
    alert('Settings saved successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
          <p className="text-gray-600">Manage system configuration and preferences</p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex items-center space-x-3">
          <button className="flex items-center px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            <Upload className="w-4 h-4 mr-2" />
            Import
          </button>
          <button className="flex items-center px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            <Download className="w-4 h-4 mr-2" />
            Export
          </button>
          <button 
            onClick={handleSave}
            disabled={!hasUnsavedChanges}
            className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
              hasUnsavedChanges
                ? 'bg-purple-600 text-white hover:bg-purple-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:w-64">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-lg mr-3">{tab.icon}</span>
                  <span className="font-medium">{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="bg-white rounded-xl shadow-sm p-6">
            {activeTab === 'general' && <GeneralSettings onChanges={() => setHasUnsavedChanges(true)} />}
            {activeTab === 'payment' && <PaymentSettings onChanges={() => setHasUnsavedChanges(true)} />}
            {activeTab === 'security' && <SecuritySettings onChanges={() => setHasUnsavedChanges(true)} />}
            {activeTab === 'notifications' && <NotificationSettings onChanges={() => setHasUnsavedChanges(true)} />}
            {activeTab === 'system' && <SystemSettings onChanges={() => setHasUnsavedChanges(true)} />}
          </div>
        </div>
      </div>
    </div>
  );
}