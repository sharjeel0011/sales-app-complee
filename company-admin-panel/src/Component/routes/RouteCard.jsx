import React from 'react';
import { MapPin, Users, Calendar, Edit, Trash2 } from 'lucide-react';
import Badge from '../ui/Badge';

export default function RouteCard({ route, onEdit, onDelete, onView }) {
  const progress = Math.round((route.completedShops / route.totalShops) * 100);
  
  return (
    <div className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-semibold text-lg text-gray-900">{route.name}</h3>
          <p className="text-gray-600 text-sm">{route.area}</p>
        </div>
        <Badge variant={route.status === 'Active' ? 'active' : 'inactive'}>
          {route.status}
        </Badge>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center">
          <Users size={20} className="mx-auto text-blue-600 mb-1" />
          <div className="text-sm text-gray-600">Bookers</div>
          <div className="font-semibold">{route.assignedBookers}</div>
        </div>
        <div className="text-center">
          <MapPin size={20} className="mx-auto text-green-600 mb-1" />
          <div className="text-sm text-gray-600">Shops</div>
          <div className="font-semibold">{route.totalShops}</div>
        </div>
        <div className="text-center">
          <Calendar size={20} className="mx-auto text-purple-600 mb-1" />
          <div className="text-sm text-gray-600">Days</div>
          <div className="font-semibold">{route.daysPerWeek}</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-gray-600">Completion</span>
          <span className="font-medium">{progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-green-500 h-2 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <div className="text-xs text-gray-500 mt-1">
          {route.completedShops} of {route.totalShops} shops visited
        </div>
      </div>

      {/* Assigned Bookers */}
      <div className="mb-4">
        <div className="text-sm text-gray-600 mb-2">Assigned To:</div>
        <div className="flex flex-wrap gap-1">
          {route.bookers.map((booker, index) => (
            <span key={index} className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded">
              {booker}
            </span>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between pt-4 border-t">
        <button 
          onClick={() => onView(route)}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          View Details
        </button>
        <div className="flex space-x-2">
          <button 
            onClick={() => onEdit(route)}
            className="text-gray-600 hover:text-gray-800"
          >
            <Edit size={16} />
          </button>
          <button 
            onClick={() => onDelete(route.id)}
            className="text-red-600 hover:text-red-800"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}