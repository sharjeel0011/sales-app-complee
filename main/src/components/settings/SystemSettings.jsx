import React, { useState } from 'react';
import { Server, Database, Cpu, RefreshCw, Archive } from 'lucide-react';

export function SystemSettings({ onChanges }) {
  const [systemSettings, setSystemSettings] = useState({
    maintenanceMode: false,
    autoBackup: true,
    backupFrequency: 'daily',
    logLevel: 'info',
    cacheEnabled: true,
    cacheDuration: 3600,
    apiRateLimit: 1000,
    fileStorage: 'local',
    maxFileSize: 10,
    dataRetention: 365
  });

  const handleChange = (key, value) => {
    setSystemSettings(prev => ({ ...prev, [key]: value }));
    onChanges();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">System Settings</h2>
        <p className="text-gray-600">Advanced system configuration and maintenance</p>
      </div>

      {/* System Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
            <span className="text-sm font-medium text-green-800">System Online</span>
          </div>
          <p className="text-xs text-green-600 mt-1">All services running normally</p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <Cpu className="w-4 h-4 text-blue-600 mr-3" />
            <span className="text-sm font-medium text-blue-800">CPU: 24%</span>
          </div>
          <p className="text-xs text-blue-600 mt-1">Optimal performance</p>
        </div>

        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center">
            <Database className="w-4 h-4 text-purple-600 mr-3" />
            <span className="text-sm font-medium text-purple-800">Storage: 68%</span>
          </div>
          <p className="text-xs text-purple-600 mt-1">1.2GB of 2GB used</p>
        </div>
      </div>

      {/* Maintenance */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center">
          <Server className="w-5 h-5 mr-2 text-gray-600" />
          Maintenance
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={systemSettings.maintenanceMode}
                onChange={(e) => handleChange('maintenanceMode', e.target.checked)}
                className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
              />
              <span className="ml-2 text-sm text-gray-700">Enable Maintenance Mode</span>
            </label>

            <label className="flex items-center">
              <input
                type="checkbox"
                checked={systemSettings.autoBackup}
                onChange={(e) => handleChange('autoBackup', e.target.checked)}
                className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
              />
              <span className="ml-2 text-sm text-gray-700">Automatic Backups</span>
            </label>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Backup Frequency
              </label>
              <select
                value={systemSettings.backupFrequency}
                onChange={(e) => handleChange('backupFrequency', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="hourly">Hourly</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Log Level
              </label>
              <select
                value={systemSettings.logLevel}
                onChange={(e) => handleChange('logLevel', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="error">Error</option>
                <option value="warn">Warning</option>
                <option value="info">Info</option>
                <option value="debug">Debug</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data Retention (Days)
              </label>
              <input
                type="number"
                value={systemSettings.dataRetention}
                onChange={(e) => handleChange('dataRetention', parseInt(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                min="30"
                max="1095"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Performance */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center mb-4">
          <Cpu className="w-5 h-5 mr-2 text-blue-600" />
          Performance
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={systemSettings.cacheEnabled}
                onChange={(e) => handleChange('cacheEnabled', e.target.checked)}
                className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
              />
              <span className="ml-2 text-sm text-gray-700">Enable Caching</span>
            </label>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cache Duration (Seconds)
              </label>
              <input
                type="number"
                value={systemSettings.cacheDuration}
                onChange={(e) => handleChange('cacheDuration', parseInt(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                min="60"
                max="86400"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                API Rate Limit (Requests/Hour)
              </label>
              <input
                type="number"
                value={systemSettings.apiRateLimit}
                onChange={(e) => handleChange('apiRateLimit', parseInt(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                min="100"
                max="10000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max File Size (MB)
              </label>
              <input
                type="number"
                value={systemSettings.maxFileSize}
                onChange={(e) => handleChange('maxFileSize', parseInt(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                min="1"
                max="100"
              />
            </div>
          </div>
        </div>
      </div>

      {/* System Actions */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center mb-4">
          <RefreshCw className="w-5 h-5 mr-2 text-orange-600" />
          System Actions
        </h3>

        <div className="flex flex-wrap gap-3">
          <button className="flex items-center px-4 py-2 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200">
            <RefreshCw className="w-4 h-4 mr-2" />
            Clear Cache
          </button>
          <button className="flex items-center px-4 py-2 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200">
            <Database className="w-4 h-4 mr-2" />
            Backup Now
          </button>
          <button className="flex items-center px-4 py-2 text-sm bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200">
            <Archive className="w-4 h-4 mr-2" />
            Optimize Database
          </button>
          <button className="flex items-center px-4 py-2 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200">
            <Server className="w-4 h-4 mr-2" />
            Restart Services
          </button>
        </div>
      </div>
    </div>
  );
}