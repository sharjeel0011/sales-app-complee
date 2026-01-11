// import React from 'react';
// import { 
//   Users, 
//   MapPin, 
//   Package, 
//   BarChart3, 
//   Warehouse,
//   Home 
// } from 'lucide-react';

// const menuItems = [
//   { name: 'Dashboard', icon: Home, path: '/' },
//   { name: 'User Management', icon: Users, path: '/users' },
//   { name: 'Routes & PJP', icon: MapPin, path: '/routes' },
//   { name: 'Products', icon: Package, path: '/products' },
//   { name: 'KPO orders', icon: Warehouse, path: '/kpo/orders' },
//    { name: 'KPO stocks', icon: Warehouse, path: '/kpo/stock' },
//   { name: 'Reports', icon: BarChart3, path: '/reports' },
// ];

// export default function Sidebar() {
//   return (
//     <div className="w-64 bg-white shadow-lg">
//       {/* Logo */}
//       <div className="p-6 border-b">
//         <h1 className="text-xl font-bold text-blue-600">Company Admin</h1>
//         <p className="text-sm text-gray-500">Sales & Distribution</p>
//       </div>

//       {/* Menu Items */}
//       <nav className="p-4">
//         {menuItems.map((item) => {
//           const Icon = item.icon;
//           return (
//             <a
//               key={item.name}
//               href={item.path}
//               className="flex items-center px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50 hover:text-blue-600 mb-2 transition-colors"
//             >
//               <Icon size={20} className="mr-3" />
//               <span className="font-medium">{item.name}</span>
//             </a>
//           );
//         })}
//       </nav>
//     </div>
//   );
// }








//new update
import React from 'react';
import { useUser } from '../../contexts/UserContext';
import { 
  Users, MapPin, Package, BarChart3, Warehouse,
  Home, Settings, FileText, Truck 
} from 'lucide-react';

export default function Sidebar() {
  const { currentUser, hasPermission } = useUser();

  // Menu items based on user role
  const getMenuItems = () => {
    const baseItems = [
      { name: 'Dashboard', icon: Home, path: '/', permission: 'viewDashboard' }
    ];

    // Company Admin menu
    if (currentUser.role === 'company_admin') {
      return [
        ...baseItems,
        { name: 'User Management', icon: Users, path: '/users' },
        { name: 'Routes & PJP', icon: MapPin, path: '/routes' },
        { name: 'Products', icon: Package, path: '/products' },
        { name: 'KPO Operations', icon: Warehouse, path: '/kpo/orders' },
        { name: 'Reports', icon: BarChart3, path: '/reports' },
        { name: 'Settings', icon: Settings, path: '/settings' }
      ];
    }

    // KPO menu
    if (currentUser.role === 'kpo') {
      return [
        ...baseItems,
        { name: 'Order Processing', icon: Package, path: '/kpo/orders' },
        { name: 'Stock Management', icon: Warehouse, path: '/kpo/stock' },
        { name: 'Loading Sheets', icon: Truck, path: '/kpo/loading' },
        { name: 'Returns', icon: FileText, path: '/kpo/returns' }
      ];
    }

    // Manager menu
    if (currentUser.role === 'manager') {
      return [
        ...baseItems,
        { name: 'My Routes', icon: MapPin, path: '/routes' },
        { name: 'Orders', icon: Package, path: '/kpo/orders' },
        { name: 'Team Reports', icon: BarChart3, path: '/reports' }
      ];
    }

    return baseItems;
  };

  const menuItems = getMenuItems().filter(item => 
    !item.permission || hasPermission(item.permission)
  );

  return (
    <div className="w-64 bg-white shadow-lg">
      {/* User Info */}
      <div className="p-6 border-b">
        <h1 className="text-xl font-bold text-blue-600">Sales & Distribution</h1>
        <div className="mt-2">
          <p className="text-sm font-medium text-gray-900">{currentUser.name}</p>
          <p className="text-xs text-gray-500 capitalize">{currentUser.role.replace('_', ' ')}</p>
          <p className="text-xs text-gray-500">{currentUser.city}</p>
        </div>
      </div>

      {/* Menu Items */}
      <nav className="p-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.name}
              href={item.path}
              className="flex items-center px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50 hover:text-blue-600 mb-2 transition-colors"
            >
              <Icon size={20} className="mr-3" />
              <span className="font-medium">{item.name}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}