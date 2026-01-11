import React, { useState } from 'react';
import { Package, Plus, Filter, AlertCircle, TrendingUp, TrendingDown } from 'lucide-react';

// Mock stock data
const mockStock = [
  {
    id: 1,
    productName: 'Coca Cola 750ml',
    sku: 'CC-750-MUM',
    category: 'Beverages',
    currentStock: 125,
    minStock: 20,
    maxStock: 500,
    lastUpdated: '2024-01-22',
    status: 'good',
    city: 'Mumbai'
  },
  {
    id: 2,
    productName: 'Lays Potato Chips',
    sku: 'LP-150-ALL',
    category: 'Snacks',
    currentStock: 8,
    minStock: 15,
    maxStock: 200,
    lastUpdated: '2024-01-21',
    status: 'low',
    city: 'Delhi'
  },
  {
    id: 3,
    productName: 'Dairy Milk Chocolate',
    sku: 'DM-100-DEL',
    category: 'Snacks',
    currentStock: 45,
    minStock: 10,
    maxStock: 150,
    lastUpdated: '2024-01-20',
    status: 'good',
    city: 'Bangalore'
  }
];

const categories = ['All', 'Beverages', 'Snacks', 'Dairy', 'Personal Care'];
const statuses = ['All', 'good', 'low', 'critical'];
const cities = ['All', 'Mumbai', 'Delhi', 'Bangalore', 'Chennai'];

export default function KPOStock() {
  const [stock, setStock] = useState(mockStock);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedCity, setSelectedCity] = useState('All');

  const filteredStock = stock.filter(item => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesStatus = selectedStatus === 'All' || item.status === selectedStatus;
    const matchesCity = selectedCity === 'All' || item.city === selectedCity;
    return matchesCategory && matchesStatus && matchesCity;
  });

  const lowStockItems = stock.filter(item => item.status === 'low' || item.status === 'critical');
  const totalStockValue = stock.reduce((sum, item) => sum + (item.currentStock * 100), 0); // Assuming avg price 100

  const stockStatusColor = (status) => {
    switch(status) {
      case 'good': return 'bg-green-100 text-green-800';
      case 'low': return 'bg-yellow-100 text-yellow-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Stock Management</h1>
          <p className="text-gray-600">Monitor and manage warehouse inventory</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700">
          <Plus size={20} className="mr-2" />
          Stock Entry
        </button>
      </div>

      {/* Stock Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{stock.length}</p>
            </div>
            <Package className="text-blue-600" size={24} />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Low Stock Items</p>
              <p className="text-2xl font-bold text-gray-900">{lowStockItems.length}</p>
            </div>
            <AlertCircle className="text-red-600" size={24} />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Stock Value</p>
              <p className="text-2xl font-bold text-gray-900">₹{totalStockValue.toLocaleString()}</p>
            </div>
            <TrendingUp className="text-green-600" size={24} />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Stock Days</p>
              <p className="text-2xl font-bold text-gray-900">14</p>
            </div>
            <TrendingDown className="text-orange-600" size={24} />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Stock Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {statuses.map(status => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* City Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              City
            </label>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {cities.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>

          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Product
            </label>
            <input
              type="text"
              placeholder="Product name or SKU"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Stock Table */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Stock</th>
              <th className="px6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Min/Max</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">City</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredStock.map((item) => {
              const stockPercentage = (item.currentStock / item.maxStock) * 100;
              return (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-medium text-gray-900">{item.productName}</div>
                      <div className="text-sm text-gray-500">{item.sku}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
                      {item.category}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{item.currentStock}</div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                      <div 
                        className={`h-2 rounded-full ${
                          stockPercentage > 50 ? 'bg-green-500' :
                          stockPercentage > 20 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${Math.min(stockPercentage, 100)}%` }}
                      ></div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {item.minStock} / {item.maxStock}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${stockStatusColor(item.status)}`}>
                      {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {item.city}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{item.lastUpdated}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Empty State */}
        {filteredStock.length === 0 && (
          <div className="text-center py-12">
            <Package className="mx-auto text-gray-400 mb-4" size={48} />
            <div className="text-gray-400 text-lg mb-2">No stock items found</div>
            <div className="text-gray-500">Try changing your filters</div>
          </div>
        )}
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center mb-2">
            <AlertCircle className="text-red-600 mr-2" size={20} />
            <h3 className="font-medium text-red-900">Low Stock Alert</h3>
          </div>
          <div className="text-sm text-red-700">
            {lowStockItems.length} items are below minimum stock level. Please restock soon.
          </div>
        </div>
      )}
    </div>
  );
}