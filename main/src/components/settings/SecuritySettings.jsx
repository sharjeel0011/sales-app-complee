import React, { useState } from 'react';
import { Shield, Lock, Key, UserCheck } from 'lucide-react';

export function SecuritySettings({ onChanges }) {
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: true,
    sessionTimeout: 60,
    passwordMinLength: 8,
    passwordRequireSpecial: true,
    passwordRequireNumbers: true,
    maxLoginAttempts: 5,
    lockoutDuration: 30,
    ipWhitelist: [],
    auditLogRetention: 365
  });

  const handleChange = (key, value) => {
    setSecuritySettings(prev => ({ ...prev, [key]: value }));
    onChanges();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Security Settings</h2>
        <p className="text-gray-600">Configure system security and access controls</p>
      </div>

      {/* Authentication */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center">
          <Lock className="w-5 h-5 mr-2 text-blue-600" />
          Authentication
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={securitySettings.twoFactorAuth}
                onChange={(e) => handleChange('twoFactorAuth', e.target.checked)}
                className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
              />
              <span className="ml-2 text-sm text-gray-700">Enable Two-Factor Authentication</span>
            </label>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Session Timeout (Minutes)
              </label>
              <input
                type="number"
                value={securitySettings.sessionTimeout}
                onChange={(e) => handleChange('sessionTimeout', parseInt(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                min="15"
                max="480"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Login Attempts
              </label>
              <input
                type="number"
                value={securitySettings.maxLoginAttempts}
                onChange={(e) => handleChange('maxLoginAttempts', parseInt(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                min="1"
                max="10"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lockout Duration (Minutes)
              </label>
              <input
                type="number"
                value={securitySettings.lockoutDuration}
                onChange={(e) => handleChange('lockoutDuration', parseInt(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                min="1"
                max="1440"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Password Policy */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center mb-4">
          <Key className="w-5 h-5 mr-2 text-green-600" />
          Password Policy
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Minimum Password Length
            </label>
            <input
              type="number"
              value={securitySettings.passwordMinLength}
              onChange={(e) => handleChange('passwordMinLength', parseInt(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              min="6"
              max="20"
            />
          </div>

          <div className="space-y-3">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={securitySettings.passwordRequireSpecial}
                onChange={(e) => handleChange('passwordRequireSpecial', e.target.checked)}
                className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
              />
              <span className="ml-2 text-sm text-gray-700">Require special characters</span>
            </label>

            <label className="flex items-center">
              <input
                type="checkbox"
                checked={securitySettings.passwordRequireNumbers}
                onChange={(e) => handleChange('passwordRequireNumbers', e.target.checked)}
                className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
              />
              <span className="ml-2 text-sm text-gray-700">Require numbers</span>
            </label>
          </div>
        </div>
      </div>

      {/* Audit & Logging */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center mb-4">
          <UserCheck className="w-5 h-5 mr-2 text-orange-600" />
          Audit & Logging
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Audit Log Retention (Days)
            </label>
            <input
              type="number"
              value={securitySettings.auditLogRetention}
              onChange={(e) => handleChange('auditLogRetention', parseInt(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              min="30"
              max="1095"
            />
            <p className="text-xs text-gray-500 mt-1">How long to keep audit logs</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              IP Whitelist
            </label>
            <textarea
              placeholder="Enter IP addresses (one per line)"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent h-24"
              onChange={(e) => handleChange('ipWhitelist', e.target.value.split('\n').filter(ip => ip.trim()))}
            />
            <p className="text-xs text-gray-500 mt-1">Leave empty to allow all IPs</p>
          </div>
        </div>
      </div>

      {/* Security Actions */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center mb-4">
          <Shield className="w-5 h-5 mr-2 text-red-600" />
          Security Actions
        </h3>

        <div className="flex flex-wrap gap-3">
          <button className="px-4 py-2 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200">
            Force Password Reset
          </button>
          <button className="px-4 py-2 text-sm bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200">
            Clear All Sessions
          </button>
          <button className="px-4 py-2 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200">
            Export Security Logs
          </button>
          <button className="px-4 py-2 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200">
            Run Security Scan
          </button>
        </div>
      </div>
    </div>
  );
}