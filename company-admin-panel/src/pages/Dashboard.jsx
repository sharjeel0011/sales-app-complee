// import React from 'react';
// import { Users, MapPin, Package, TrendingUp } from 'lucide-react';

// const stats = [
//   {
//     title: 'Total Bookers',
//     value: '24',
//     change: '+2',
//     icon: Users,
//     color: 'blue'
//   },
//   {
//     title: 'Active Routes',
//     value: '18',
//     change: '+3',
//     icon: MapPin,
//     color: 'green'
//   },
//   {
//     title: 'Products',
//     value: '156',
//     change: '+12',
//     icon: Package,
//     color: 'purple'
//   },
//   {
//     title: 'Today\'s Orders',
//     value: '47',
//     change: '+8',
//     icon: TrendingUp,
//     color: 'orange'
//   }
// ];

// export default function Dashboard() {
//   return (
//     <div>
//       {/* Page Header */}
//       <div className="mb-8">
//         <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
//         <p className="text-gray-600">Welcome to Company Admin Panel</p>
//       </div>

//       {/* Stats Grid */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
//         {stats.map((stat) => {
//           const Icon = stat.icon;
//           return (
//             <div key={stat.title} className="bg-white rounded-xl shadow-sm border p-6">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-sm font-medium text-gray-600">{stat.title}</p>
//                   <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
//                   <p className="text-sm text-green-600 mt-1">{stat.change} from last week</p>
//                 </div>
//                 <div className={`p-3 rounded-lg bg-${stat.color}-100`}>
//                   <Icon className={`text-${stat.color}-600`} size={24} />
//                 </div>
//               </div>
//             </div>
//           );
//         })}
//       </div>

//       {/* Recent Activity & Quick Actions */}
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         {/* Recent Activity */}
//         <div className="bg-white rounded-xl shadow-sm border p-6">
//           <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
//           <div className="space-y-3">
//             {[
//               'New booker John Doe added',
//               'Route #5 assigned to Sarah',
//               'Product prices updated',
//               'KPO processed 23 orders'
//             ].map((activity, index) => (
//               <div key={index} className="flex items-center text-sm">
//                 <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
//                 <span className="text-gray-700">{activity}</span>
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* Quick Actions */}
//         <div className="bg-white rounded-xl shadow-sm border p-6">
//           <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
//           <div className="grid grid-cols-2 gap-3">
//             <button className="p-4 bg-blue-50 rounded-lg text-blue-700 font-medium hover:bg-blue-100 transition-colors">
//               Add User
//             </button>
//             <button className="p-4 bg-green-50 rounded-lg text-green-700 font-medium hover:bg-green-100 transition-colors">
//               Create Route
//             </button>
//             <button className="p-4 bg-purple-50 rounded-lg text-purple-700 font-medium hover:bg-purple-100 transition-colors">
//               Add Product
//             </button>
//             <button className="p-4 bg-orange-50 rounded-lg text-orange-700 font-medium hover:bg-orange-100 transition-colors">
//               View Reports
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }













import React, { useState } from 'react';
import { Users, MapPin, Package, TrendingUp, MapPin as MapIcon } from 'lucide-react';

// Cities data
const cities = [
  { id: 'mumbai', name: 'Mumbai', bookers: 24, routes: 18, sales: 125000 },
  { id: 'delhi', name: 'Delhi', bookers: 32, routes: 25, sales: 185000 },
  { id: 'bangalore', name: 'Bangalore', bookers: 18, routes: 12, sales: 98000 },
  { id: 'chennai', name: 'Chennai', bookers: 15, routes: 10, sales: 75000 },
  { id: 'kolkata', name: 'Kolkata', bookers: 12, routes: 8, sales: 62000 },
  { id: 'hyderabad', name: 'Hyderabad', bookers: 14, routes: 9, sales: 71000 }
];

export default function Dashboard() {
  const [selectedCity, setSelectedCity] = useState('mumbai');
  
  const currentCity = cities.find(city => city.id === selectedCity);

  const stats = [
    {
      title: 'Total Bookers',
      value: currentCity?.bookers || 0,
      change: '+2',
      icon: Users,
      color: 'blue'
    },
    {
      title: 'Active Routes',
      value: currentCity?.routes || 0,
      change: '+3',
      icon: MapPin,
      color: 'green'
    },
    {
      title: 'Products',
      value: '156',
      change: '+12',
      icon: Package,
      color: 'purple'
    },
    {
      title: 'Monthly Sales',
      value: `₹${currentCity?.sales?.toLocaleString() || '0'}`,
      change: '+8%',
      icon: TrendingUp,
      color: 'orange'
    }
  ];

  return (
    <div>
      {/* City Selector */}
      <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <MapIcon size={20} className="mr-2 text-blue-600" />
          Select City
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {cities.map(city => (
            <button
              key={city.id}
              onClick={() => setSelectedCity(city.id)}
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

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          {currentCity?.name} Dashboard
        </h1>
        <p className="text-gray-600">City-wise performance overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.title} className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <p className="text-sm text-green-600 mt-1">{stat.change} from last week</p>
                </div>
                <div className={`p-3 rounded-lg bg-${stat.color}-100`}>
                  <Icon className={`text-${stat.color}-600`} size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">Recent Activity - {currentCity?.name}</h2>
          <div className="space-y-3">
            {[
              `New booker added in ${currentCity?.name}`,
              `Route #5 assigned in ${currentCity?.name}`,
              'Product prices updated',
              'KPO processed 23 orders'
            ].map((activity, index) => (
              <div key={index} className="flex items-center text-sm">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                <span className="text-gray-700">{activity}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <button className="p-4 bg-blue-50 rounded-lg text-blue-700 font-medium hover:bg-blue-100 transition-colors">
              Add User
            </button>
            <button className="p-4 bg-green-50 rounded-lg text-green-700 font-medium hover:bg-green-100 transition-colors">
              Create Route
            </button>
            <button className="p-4 bg-purple-50 rounded-lg text-purple-700 font-medium hover:bg-purple-100 transition-colors">
              Add Product
            </button>
            <button className="p-4 bg-orange-50 rounded-lg text-orange-700 font-medium hover:bg-orange-100 transition-colors">
              View Reports
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}