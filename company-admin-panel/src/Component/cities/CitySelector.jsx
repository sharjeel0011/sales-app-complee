import React from 'react';
import { MapPin } from 'lucide-react';

const cities = [
  { id: 'mumbai', name: 'Mumbai', bookers: 24, routes: 18 },
  { id: 'delhi', name: 'Delhi', bookers: 32, routes: 25 },
  { id: 'bangalore', name: 'Bangalore', bookers: 18, routes: 12 },
  { id: 'chennai', name: 'Chennai', bookers: 15, routes: 10 },
  { id: 'kolkata', name: 'Kolkata', bookers: 12, routes: 8 },
  { id: 'hyderabad', name: 'Hyderabad', bookers: 14, routes: 9 }
];

export default function CitySelector({ selectedCity, onCityChange }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <MapPin size={20} className="mr-2 text-blue-600" />
        Select City
      </h3>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {cities.map(city => (
          <button
            key={city.id}
            onClick={() => onCityChange(city.id)}
            className={`p-4 rounded-lg border-2 text-left transition-all ${
              selectedCity === city.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
          >
            <div className="font-medium text-gray-900">{city.name}</div>
            <div className="text-sm text-gray-600 mt-1">
              {city.bookers} bookers • {city.routes} routes
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}