import React, { useState } from 'react';
import { CreditCard, DollarSign, Receipt } from 'lucide-react';

export function PaymentSettings({ onChanges }) {
  const [paymentSettings, setPaymentSettings] = useState({
    currency: 'PKR',
    taxRate: 16,
    invoicePrefix: 'SB',
    paymentMethods: ['bank_transfer', 'jazzcash', 'easypaisa'],
    autoInvoice: true,
    lateFee: 500,
    gracePeriod: 7
  });

  const handleChange = (key, value) => {
    setPaymentSettings(prev => ({ ...prev, [key]: value }));
    onChanges();
  };

  const paymentMethodOptions = [
    { id: 'bank_transfer', name: 'Bank Transfer', enabled: true },
    { id: 'jazzcash', name: 'JazzCash', enabled: true },
    { id: 'easypaisa', name: 'EasyPaisa', enabled: true },
    { id: 'credit_card', name: 'Credit Card', enabled: false },
    { id: 'paypal', name: 'PayPal', enabled: false }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Payment Settings</h2>
        <p className="text-gray-600">Configure payment gateways and billing preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Currency & Tax */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center">
            <DollarSign className="w-5 h-5 mr-2 text-green-600" />
            Currency & Tax
          </h3>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Default Currency
            </label>
            <select
              value={paymentSettings.currency}
              onChange={(e) => handleChange('currency', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="PKR">Pakistani Rupee (PKR)</option>
              <option value="USD">US Dollar (USD)</option>
              <option value="EUR">Euro (EUR)</option>
              <option value="GBP">British Pound (GBP)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tax Rate (%)
            </label>
            <input
              type="number"
              value={paymentSettings.taxRate}
              onChange={(e) => handleChange('taxRate', parseFloat(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              min="0"
              max="100"
              step="0.1"
            />
          </div>
        </div>

        {/* Invoice Settings */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center">
            <Receipt className="w-5 h-5 mr-2 text-blue-600" />
            Invoice Settings
          </h3>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Invoice Prefix
            </label>
            <input
              type="text"
              value={paymentSettings.invoicePrefix}
              onChange={(e) => handleChange('invoicePrefix', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              maxLength="10"
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={paymentSettings.autoInvoice}
                onChange={(e) => handleChange('autoInvoice', e.target.checked)}
                className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
              />
              <span className="ml-2 text-sm text-gray-700">Auto-generate invoices</span>
            </label>
          </div>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center mb-4">
          <CreditCard className="w-5 h-5 mr-2 text-purple-600" />
          Payment Methods
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {paymentMethodOptions.map((method) => (
            <label key={method.id} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
              <input
                type="checkbox"
                checked={paymentSettings.paymentMethods.includes(method.id)}
                onChange={(e) => {
                  const updatedMethods = e.target.checked
                    ? [...paymentSettings.paymentMethods, method.id]
                    : paymentSettings.paymentMethods.filter(m => m !== method.id);
                  handleChange('paymentMethods', updatedMethods);
                }}
                disabled={!method.enabled}
                className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
              />
              <span className={`ml-3 text-sm ${method.enabled ? 'text-gray-700' : 'text-gray-400'}`}>
                {method.name}
                {!method.enabled && <span className="text-xs text-orange-600 ml-2">(Coming Soon)</span>}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Late Payment Settings */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Late Payment Settings</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Late Fee Amount
            </label>
            <div className="flex">
              <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                ₹
              </span>
              <input
                type="number"
                value={paymentSettings.lateFee}
                onChange={(e) => handleChange('lateFee', parseInt(e.target.value))}
                className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-r-md border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                min="0"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Grace Period (Days)
            </label>
            <input
              type="number"
              value={paymentSettings.gracePeriod}
              onChange={(e) => handleChange('gracePeriod', parseInt(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              min="0"
              max="30"
            />
          </div>
        </div>
      </div>
    </div>
  );
}