// import React from 'react';
// import { StatsGrid } from '../components/ui/StatsGraid';
// import { RecentActivity } from '../components/';

// export function Dashboard() {
//   return (
//     <div className="space-y-6">
//       {/* Page Header */}
//       <div>
//         <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
//         <p className="text-gray-600">System overview and key metrics</p>
//       </div>

//       {/* Stats Grid */}
//       <StatsGrid />

//       {/* Charts & Recent Activity */}
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         <div className="bg-white rounded-xl shadow-sm p-6">
//           <h3 className="text-lg font-semibold mb-4">Revenue Trend</h3>
//           <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
//             <p className="text-gray-500">Revenue Chart - Recharts integration</p>
//           </div>
//         </div>

//         <RecentActivity />
//       </div>
//     </div>
//   );
// }





import React from 'react';
import { StatsGrid } from '../components/ui/StatsGraid';
import { RecentActivity } from '../components/ui/RecentActivity';

export function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-600">System overview and key metrics</p>
      </div>

      {/* Stats Grid */}
      <StatsGrid />

      {/* Charts & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">Revenue Trend</h3>
          <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
            <p className="text-gray-500">Revenue Chart - Recharts integration</p>
          </div>
        </div>

        {/* ✅ NOW THIS WILL WORK */}
        <RecentActivity />
      </div>
    </div>
  );
}