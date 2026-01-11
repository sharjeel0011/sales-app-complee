import React, { useState } from 'react';
import { X, Save, MapPin, Users, Calendar } from 'lucide-react';

const areas = ['North Zone', 'South Zone', 'East Zone', 'West Zone', 'Central Zone'];
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const bookers = ['John Doe', 'Sarah Wilson', 'Mike Johnson', 'Emma Davis'];

export default function RouteForm({ route = null, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    name: route?.name || '',
    area: route?.area || 'North Zone',
    status: route?.status || 'Active',
    totalShops: route?.totalShops || 0,
    daysPerWeek: route?.daysPerWeek || 1,
    assignedBookers: route?.assignedBookers || [],
    pjp: route?.pjp || []
  });

  const [newShop, setNewShop] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleBookerToggle = (booker) => {
    setFormData(prev => ({
      ...prev,
      assignedBookers: prev.assignedBookers.includes(booker)
        ? prev.assignedBookers.filter(b => b !== booker)
        : [...prev.assignedBookers, booker]
    }));
  };

  const addShopToPJP = () => {
    if (newShop.trim()) {
      setFormData(prev => ({
        ...prev,
        pjp: [...prev.pjp, newShop.trim()]
      }));
      setNewShop('');
    }
  };

  const removeShopFromPJP = (index) => {
    setFormData(prev => ({
      ...prev,
      pjp: prev.pjp.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-bold text-gray-900">
            {route ? 'Edit Route' : 'Create New Route'}
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Route Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., Monday North Route"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Area *
              </label>
              <select
                value={formData.area}
                onChange={(e) => handleChange('area', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {areas.map(area => (
                  <option key={area} value={area}>{area}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Status & Shops */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status *
              </label>
              <select
                value={formData.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total Shops *
              </label>
              <input
                type="number"
                required
                min="0"
                value={formData.totalShops}
                onChange={(e) => handleChange('totalShops', parseInt(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Days per Week */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Days Per Week
            </label>
            <div className="flex flex-wrap gap-2">
              {days.map(day => (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleChange('daysPerWeek', days.indexOf(day) + 1)}
                  className={`px-3 py-2 rounded-lg border text-sm ${
                    formData.daysPerWeek === days.indexOf(day) + 1
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          {/* Assign Bookers */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Assign Bookers
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {bookers.map(booker => (
                <label key={booker} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={formData.assignedBookers.includes(booker)}
                    onChange={() => handleBookerToggle(booker)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{booker}</span>
                </label>
              ))}
            </div>
          </div>

          {/* PJP - Primary Journey Plan */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Primary Journey Plan (PJP)
            </label>
            
            {/* Add Shop to PJP */}
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={newShop}
                onChange={(e) => setNewShop(e.target.value)}
                placeholder="Add shop to PJP sequence"
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={addShopToPJP}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Add
              </button>
            </div>

            {/* PJP List */}
            <div className="border rounded-lg p-3 bg-gray-50">
              {formData.pjp.length > 0 ? (
                <div className="space-y-2">
                  {formData.pjp.map((shop, index) => (
                    <div key={index} className="flex items-center justify-between bg-white p-2 rounded">
                      <div className="flex items-center">
                        <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full text-xs flex items-center justify-center mr-2">
                          {index + 1}
                        </span>
                        <span>{shop}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeShopFromPJP(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-500 py-4">
                  No shops added to PJP yet
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
            >
              <Save size={16} className="mr-2" />
              {route ? 'Update Route' : 'Create Route'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}