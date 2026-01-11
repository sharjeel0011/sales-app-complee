import React from 'react';
import { Search, Filter, Plus } from 'lucide-react';

const statuses = ['All', 'Active', 'Inactive'];
const areas = ['All', 'North', 'South', 'East', 'West', 'Central'];

export default function RouteFilters({ 
  searchTerm, 
  onSearchChange, 
  selectedStatus, 
  onStatusChange,
  selectedArea,
  onAreaChange,
  onAddRoute 
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {/* Search */}
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search routes..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Status Filter */}
        <select
          value={selectedStatus}
          onChange={(e) => onStatusChange(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {statuses.map(status => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>

        {/* Area Filter */}
        <select
          value={selectedArea}
          onChange={(e) => onAreaChange(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {areas.map(area => (
            <option key={area} value={area}>{area}</option>
          ))}
        </select>

        {/* Add Route Button */}
        <button 
          onClick={onAddRoute}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center justify-center hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Add Route
        </button>
      </div>
    </div>
  );
}