// import React, { useState } from 'react';
// import { 
//   BarChart3, TrendingUp, Download, Filter, 
//   Calendar, Package, DollarSign, Users 
// } from 'lucide-react';

// // Mock reports data
// const mockSalesData = [
//   { date: '2024-01-22', orders: 45, amount: 125000, shops: 32 },
//   { date: '2024-01-21', orders: 38, amount: 98000, shops: 28 },
//   { date: '2024-01-20', orders: 52, amount: 145000, shops: 35 },
//   { date: '2024-01-19', orders: 41, amount: 112000, shops: 30 },
//   { date: '2024-01-18', orders: 47, amount: 128000, shops: 33 },
// ];

// const topProducts = [
//   { name: 'Coca Cola 750ml', sold: 245, revenue: 61250 },
//   { name: 'Lays Chips', sold: 189, revenue: 37800 },
//   { name: 'Dairy Milk', sold: 156, revenue: 31200 },
//   { name: 'Pepsi 750ml', sold: 142, revenue: 35500 },
// ];

// const routePerformance = [
//   { route: 'Route A - North', tse: 'Ali Ahmed', shops: 25, orders: 38, amount: 95000 },
//   { route: 'Route B - South', tse: 'Sara Khan', shops: 22, orders: 32, amount: 82000 },
//   { route: 'Route C - East', tse: 'Ahmed Raza', shops: 18, orders: 28, amount: 75000 },
// ];

// export default function Reports() {
//   const [dateRange, setDateRange] = useState('today');
//   const [reportType, setReportType] = useState('sales');

//   return (
//     <div>
//       {/* Page Header */}
//       <div className="flex justify-between items-center mb-6">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
//           <p className="text-gray-600">Track performance and generate insights</p>
//         </div>
//         <div className="flex space-x-3">
//           <button className="border border-gray-300 px-4 py-2 rounded-lg flex items-center hover:bg-gray-50">
//             <Calendar size={18} className="mr-2" />
//             Date Range
//           </button>
//           <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700">
//             <Download size={18} className="mr-2" />
//             Export Report
//           </button>
//         </div>
//       </div>

//       {/* Report Type Selector */}
//       <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
//         <button 
//           className={`p-4 rounded-xl border ${reportType === 'sales' ? 'bg-blue-50 border-blue-300' : 'bg-white border-gray-200'}`}
//           onClick={() => setReportType('sales')}
//         >
//           <DollarSign className="text-blue-600 mb-2" size={24} />
//           <h3 className="font-medium text-gray-900">Sales Report</h3>
//           <p className="text-sm text-gray-600">Order wise summary</p>
//         </button>
        
//         <button 
//           className={`p-4 rounded-xl border ${reportType === 'stock' ? 'bg-blue-50 border-blue-300' : 'bg-white border-gray-200'}`}
//           onClick={() => setReportType('stock')}
//         >
//           <Package className="text-green-600 mb-2" size={24} />
//           <h3 className="font-medium text-gray-900">Stock Report</h3>
//           <p className="text-sm text-gray-600">Inventory status</p>
//         </button>
        
//         <button 
//           className={`p-4 rounded-xl border ${reportType === 'route' ? 'bg-blue-50 border-blue-300' : 'bg-white border-gray-200'}`}
//           onClick={() => setReportType('route')}
//         >
//           <Users className="text-purple-600 mb-2" size={24} />
//           <h3 className="font-medium text-gray-900">Route Performance</h3>
//           <p className="text-sm text-gray-600">TSE/Booker tracking</p>
//         </button>
        
//         <button 
//           className={`p-4 rounded-xl border ${reportType === 'financial' ? 'bg-blue-50 border-blue-300' : 'bg-white border-gray-200'}`}
//           onClick={() => setReportType('financial')}
//         >
//           <TrendingUp className="text-orange-600 mb-2" size={24} />
//           <h3 className="font-medium text-gray-900">Financial</h3>
//           <p className="text-sm text-gray-600">Payments & dues</p>
//         </button>
//       </div>

//       {/* Sales Summary */}
//       <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
//         <div className="bg-white rounded-xl shadow-sm border p-6">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600">Total Orders</p>
//               <p className="text-2xl font-bold text-gray-900">215</p>
//             </div>
//             <Package className="text-blue-600" size={24} />
//           </div>
//         </div>
        
//         <div className="bg-white rounded-xl shadow-sm border p-6">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600">Total Revenue</p>
//               <p className="text-2xl font-bold text-gray-900">₹5,92,000</p>
//             </div>
//             <DollarSign className="text-green-600" size={24} />
//           </div>
//         </div>
        
//         <div className="bg-white rounded-xl shadow-sm border p-6">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600">Active Shops</p>
//               <p className="text-2xl font-bold text-gray-900">158</p>
//             </div>
//             <Users className="text-purple-600" size={24} />
//           </div>
//         </div>
        
//         <div className="bg-white rounded-xl shadow-sm border p-6">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600">Avg Order Value</p>
//               <p className="text-2xl font-bold text-gray-900">₹2,754</p>
//             </div>
//             <TrendingUp className="text-orange-600" size={24} />
//           </div>
//         </div>
//       </div>

//       {/* Sales Chart & Table */}
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
//         {/* Sales Chart */}
//         <div className="bg-white rounded-xl shadow-sm border p-6">
//           <div className="flex justify-between items-center mb-6">
//             <h2 className="text-lg font-semibold text-gray-900">Daily Sales Trend</h2>
//             <select className="border border-gray-300 rounded-lg px-3 py-1 text-sm">
//               <option>Last 7 Days</option>
//               <option>Last 30 Days</option>
//               <option>This Month</option>
//             </select>
//           </div>
//           <div className="h-64 flex items-end space-x-2">
//             {mockSalesData.map((day, index) => (
//               <div key={index} className="flex-1 flex flex-col items-center">
//                 <div 
//                   className="w-full bg-blue-500 rounded-t-lg"
//                   style={{ height: `${(day.amount / 150000) * 200}px` }}
//                 ></div>
//                 <div className="text-xs text-gray-500 mt-2">
//                   {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
//                 </div>
//                 <div className="text-sm font-medium">₹{(day.amount/1000).toFixed(0)}K</div>
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* Top Products */}
//         <div className="bg-white rounded-xl shadow-sm border p-6">
//           <h2 className="text-lg font-semibold text-gray-900 mb-6">Top Selling Products</h2>
//           <div className="space-y-4">
//             {topProducts.map((product, index) => (
//               <div key={index} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
//                 <div>
//                   <div className="font-medium text-gray-900">{product.name}</div>
//                   <div className="text-sm text-gray-500">{product.sold} units sold</div>
//                 </div>
//                 <div className="text-right">
//                   <div className="font-medium text-gray-900">₹{product.revenue.toLocaleString()}</div>
//                   <div className="text-sm text-green-600">+12% growth</div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* Route Performance Table */}
//       <div className="bg-white rounded-xl shadow-sm border overflow-hidden mb-6">
//         <div className="p-6 border-b">
//           <h2 className="text-lg font-semibold text-gray-900">Route Performance</h2>
//         </div>
//         <table className="w-full">
//           <thead className="bg-gray-50">
//             <tr>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Route</th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TSE</th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Shops Visited</th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Orders</th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Performance</th>
//             </tr>
//           </thead>
//           <tbody className="divide-y divide-gray-200">
//             {routePerformance.map((route, index) => (
//               <tr key={index} className="hover:bg-gray-50">
//                 <td className="px-6 py-4 font-medium text-gray-900">{route.route}</td>
//                 <td className="px-6 py-4">{route.tse}</td>
//                 <td className="px-6 py-4">{route.shops}</td>
//                 <td className="px-6 py-4">{route.orders}</td>
//                 <td className="px-6 py-4">₹{route.amount.toLocaleString()}</td>
//                 <td className="px-6 py-4">
//                   <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
//                     Excellent
//                   </span>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>

//       {/* Export Options */}
//       <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
//         <div className="flex items-center justify-between">
//           <div>
//             <h3 className="font-medium text-blue-900 mb-1">Export Reports</h3>
//             <p className="text-sm text-blue-700">Download reports in Excel, PDF or CSV format</p>
//           </div>
//           <div className="flex space-x-3">
//             <button className="bg-white border border-blue-300 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-50 flex items-center">
//               <Download size={18} className="mr-2" />
//               Excel
//             </button>
//             <button className="bg-white border border-blue-300 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-50 flex items-center">
//               <Download size={18} className="mr-2" />
//               PDF
//             </button>
//             <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center">
//               <Download size={18} className="mr-2" />
//               All Reports
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }










import React, { useState } from 'react';
import { 
  BarChart3, TrendingUp, Download, Filter, Calendar, 
  Package, DollarSign, Users, MapPin, Target, Clock,
  Award, ShoppingBag, Phone, Navigation, CheckCircle,
  AlertCircle, Activity, Layers, PieChart, FileText
} from 'lucide-react';

// Mock detailed data
const productiveShops = [
  { 
    shopId: 'SH001', 
    name: 'Al-Madina Store', 
    owner: 'Ahmed Raza',
    phone: '+92 300 1234567',
    address: 'Gulshan-e-Iqbal',
    route: 'Route A - North',
    visits: 25,
    orders: 22,
    conversion: '88%',
    totalAmount: 145000,
    avgOrderValue: 6590,
    lastOrder: '2024-01-22',
    status: 'active'
  },
  {
    shopId: 'SH002',
    name: 'City Mart',
    owner: 'Sara Khan',
    phone: '+92 300 7654321',
    address: 'Defence',
    route: 'Route B - South',
    visits: 20,
    orders: 18,
    conversion: '90%',
    totalAmount: 128000,
    avgOrderValue: 7111,
    lastOrder: '2024-01-21',
    status: 'active'
  },
  {
    shopId: 'SH003',
    name: 'Quick Shop',
    owner: 'Ali Hassan',
    phone: '+92 300 9876543',
    address: 'North Nazimabad',
    route: 'Route A - North',
    visits: 15,
    orders: 8,
    conversion: '53%',
    totalAmount: 45000,
    avgOrderValue: 5625,
    lastOrder: '2024-01-18',
    status: 'needs_attention'
  },
];

const bookerPerformance = [
  {
    id: 'B001',
    name: 'Ali Ahmed',
    route: 'Route A - North',
    totalShops: 45,
    visitedToday: 12,
    ordersToday: 9,
    conversionRate: '75%',
    totalAmount: 85000,
    avgVisitTime: '25 mins',
    startTime: '09:00 AM',
    endTime: '05:30 PM',
    status: 'active',
    location: 'Gulshan-e-Iqbal'
  },
  {
    id: 'B002',
    name: 'Sara Khan',
    route: 'Route B - South',
    totalShops: 38,
    visitedToday: 10,
    ordersToday: 8,
    conversionRate: '80%',
    totalAmount: 72000,
    avgVisitTime: '22 mins',
    startTime: '09:15 AM',
    endTime: '05:45 PM',
    status: 'active',
    location: 'Defence Phase 5'
  },
];

const productPerformance = [
  {
    product: 'Coca Cola 750ml',
    category: 'Beverages',
    stock: 125,
    soldToday: 45,
    soldWeek: 245,
    soldMonth: 980,
    revenue: 245000,
    avgDaily: 35,
    growth: '+15%',
    stockStatus: 'good'
  },
  {
    product: 'Lays Potato Chips',
    category: 'Snacks',
    stock: 85,
    soldToday: 28,
    soldWeek: 189,
    soldMonth: 750,
    revenue: 189000,
    avgDaily: 27,
    growth: '+8%',
    stockStatus: 'low'
  },
];

const routeEfficiency = [
  {
    route: 'Route A - North',
    booker: 'Ali Ahmed',
    totalShops: 45,
    productiveShops: 32,
    nonProductiveShops: 13,
    efficiency: '71%',
    avgOrderValue: 6850,
    kmCovered: 45,
    fuelCost: 3500,
    roi: '12.5x'
  },
  {
    route: 'Route B - South',
    booker: 'Sara Khan',
    totalShops: 38,
    productiveShops: 28,
    nonProductiveShops: 10,
    efficiency: '74%',
    avgOrderValue: 7200,
    kmCovered: 38,
    fuelCost: 3100,
    roi: '14.2x'
  },
];

export default function Reports() {
  const [activeTab, setActiveTab] = useState('productiveShops');
  const [dateRange, setDateRange] = useState('today');
  const [selectedRoute, setSelectedRoute] = useState('all');

  const tabs = [
    { id: 'productiveShops', name: 'Productive Shops', icon: Award },
    { id: 'bookerPerformance', name: 'Booker Performance', icon: Users },
    { id: 'productAnalysis', name: 'Product Analysis', icon: Package },
    { id: 'routeEfficiency', name: 'Route Efficiency', icon: MapPin },
    { id: 'conversion', name: 'Conversion Rate', icon: Target },
    { id: 'attendance', name: 'Attendance & GPS', icon: Navigation }
  ];

  return (
    <div>
      {/* Page Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Field Performance Reports</h1>
          <p className="text-gray-600">Detailed insights for sales team optimization</p>
        </div>
        <div className="flex space-x-3">
          <div className="flex items-center space-x-2">
            <Calendar size={18} className="text-gray-500" />
            <select 
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <MapPin size={18} className="text-gray-500" />
            <select 
              value={selectedRoute}
              onChange={(e) => setSelectedRoute(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Routes</option>
              <option value="route_a">Route A - North</option>
              <option value="route_b">Route B - South</option>
              <option value="route_c">Route C - East</option>
            </select>
          </div>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700">
            <Download size={18} className="mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Bookers</p>
              <p className="text-2xl font-bold text-gray-900">8</p>
              <p className="text-xs text-green-600 mt-1">+2 this week</p>
            </div>
            <Users className="text-blue-600" size={24} />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Productive Shops</p>
              <p className="text-2xl font-bold text-gray-900">158</p>
              <p className="text-xs text-green-600 mt-1">88% of total</p>
            </div>
            <Award className="text-green-600" size={24} />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Conversion Rate</p>
              <p className="text-2xl font-bold text-gray-900">76%</p>
              <p className="text-xs text-yellow-600 mt-1">-2% from last week</p>
            </div>
            <Target className="text-purple-600" size={24} />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Visit Time</p>
              <p className="text-2xl font-bold text-gray-900">23m</p>
              <p className="text-xs text-green-600 mt-1">Optimal</p>
            </div>
            <Clock className="text-orange-600" size={24} />
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-white rounded-xl shadow-sm border mb-6">
        <div className="border-b">
          <nav className="flex overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon size={18} className="mr-2" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>
        
        <div className="p-6">
          {/* Productive Shops Tab */}
          {activeTab === 'productiveShops' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Productive Shops Analysis</h2>
                <div className="text-sm text-gray-600">
                  Showing {productiveShops.length} shops • Conversion threshold: 60%
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Shop Details</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Route</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Visits/Orders</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Conversion</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {productiveShops.map((shop) => (
                      <tr key={shop.shopId} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div>
                            <div className="font-medium text-gray-900">{shop.name}</div>
                            <div className="text-sm text-gray-500">{shop.owner}</div>
                            <div className="text-xs text-gray-400 flex items-center mt-1">
                              <Phone size={12} className="mr-1" />
                              {shop.phone}
                            </div>
                            <div className="text-xs text-gray-400">{shop.address}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                            {shop.route}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm">
                            <div>Visits: <span className="font-medium">{shop.visits}</span></div>
                            <div>Orders: <span className="font-medium">{shop.orders}</span></div>
                            <div className="text-xs text-gray-500">Last: {shop.lastOrder}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="w-24 bg-gray-200 rounded-full h-2 mr-3">
                              <div 
                                className={`h-2 rounded-full ${
                                  parseFloat(shop.conversion) > 75 ? 'bg-green-500' :
                                  parseFloat(shop.conversion) > 50 ? 'bg-yellow-500' : 'bg-red-500'
                                }`}
                                style={{ width: shop.conversion }}
                              ></div>
                            </div>
                            <span className={`font-medium ${
                              parseFloat(shop.conversion) > 75 ? 'text-green-600' :
                              parseFloat(shop.conversion) > 50 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {shop.conversion}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm">
                            <div className="font-medium">₹{shop.totalAmount.toLocaleString()}</div>
                            <div className="text-xs text-gray-500">Avg: ₹{shop.avgOrderValue}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            shop.status === 'active' 
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {shop.status === 'active' ? 'Active' : 'Needs Attention'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex space-x-2">
                            <button className="text-blue-600 hover:text-blue-800 text-sm">
                              View Details
                            </button>
                            <button className="text-green-600 hover:text-green-800 text-sm">
                              Call Now
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Shop Categories */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-blue-700">High Performing</div>
                      <div className="text-2xl font-bold text-blue-900">48</div>
                      <div className="text-xs text-blue-600">Conversion  80%</div>
                    </div>
                    <Award className="text-blue-600" size={24} />
                  </div>
                </div>
                
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-yellow-700">Medium Performing</div>
                      <div className="text-2xl font-bold text-yellow-900">82</div>
                      <div className="text-xs text-yellow-600">Conversion 50-80%</div>
                    </div>
                    <Activity className="text-yellow-600" size={24} />
                  </div>
                </div>
                
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-red-700">Low Performing</div>
                      <div className="text-2xl font-bold text-red-900">28</div>
                      <div className="text-xs text-red-600">Conversion  50% </div>
                    </div>
                    <AlertCircle className="text-red-600" size={24} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Booker Performance Tab */}
          {activeTab === 'bookerPerformance' && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-6">Booker Live Performance</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {bookerPerformance.map((booker) => (
                  <div key={booker.id} className="bg-white border border-gray-200 rounded-xl p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">{booker.name}</h3>
                        <div className="flex items-center text-sm text-gray-500 mt-1">
                          <MapPin size={14} className="mr-1" />
                          {booker.route}
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        booker.status === 'active' 
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {booker.status === 'active' ? '● Active Now' : 'Offline'}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="text-sm text-gray-600">Visited Today</div>
                        <div className="text-xl font-bold text-gray-900">{booker.visitedToday}</div>
                        <div className="text-xs text-gray-500">of {booker.totalShops} shops</div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="text-sm text-gray-600">Orders Today</div>
                        <div className="text-xl font-bold text-gray-900">{booker.ordersToday}</div>
                        <div className="text-xs text-gray-500">₹{booker.totalAmount.toLocaleString()}</div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Conversion Rate</span>
                        <span className="font-medium text-green-600">{booker.conversionRate}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Avg Visit Time</span>
                        <span className="font-medium text-gray-900">{booker.avgVisitTime}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Current Location</span>
                        <span className="font-medium text-blue-600">{booker.location}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Working Hours</span>
                        <span className="font-medium text-gray-900">{booker.startTime} - {booker.endTime}</span>
                      </div>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t">
                      <button className="w-full bg-blue-50 text-blue-700 py-2 rounded-lg hover:bg-blue-100 flex items-center justify-center">
                        <Navigation size={16} className="mr-2" />
                        Track Live Location
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Performance Summary */}
              <div className="mt-6 bg-gray-50 border border-gray-200 rounded-xl p-6">
                <h3 className="font-medium text-gray-900 mb-4">Team Performance Summary</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">8</div>
                    <div className="text-sm text-gray-600">Total Bookers</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">76%</div>
                    <div className="text-sm text-gray-600">Avg Conversion</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">142</div>
                    <div className="text-sm text-gray-600">Total Orders Today</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">₹9.8L</div>
                    <div className="text-sm text-gray-600">Total Revenue</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Add other tabs content similarly... */}
          
          {/* Coming Soon for other tabs */}
          {(activeTab === 'productAnalysis' || activeTab === 'routeEfficiency' || 
            activeTab === 'conversion' || activeTab === 'attendance') && (
            <div className="text-center py-12">
              <FileText className="mx-auto text-gray-400 mb-4" size={48} />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Detailed Report Coming Soon</h3>
              <p className="text-gray-600">This section is under active development</p>
            </div>
          )}
        </div>
      </div>

      {/* Actionable Insights */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
        <h3 className="font-medium text-blue-900 mb-4 flex items-center">
          <AlertCircle size={20} className="mr-2" />
          Actionable Insights
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4">
            <div className="text-sm font-medium text-gray-900 mb-2">Focus Areas</div>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• 28 shops need conversion improvement</li>
              <li>• Route C has lowest efficiency (62%)</li>
              <li>• 3 bookers below 60% conversion</li>
            </ul>
          </div>
          <div className="bg-white rounded-lg p-4">
            <div className="text-sm font-medium text-gray-900 mb-2">Recommendations</div>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Train bookers on low-performing routes</li>
              <li>• Revisit 15+ non-productive shops</li>
              <li>• Optimize route planning for efficiency</li>
            </ul>
          </div>
          <div className="bg-white rounded-lg p-4">
            <div className="text-sm font-medium text-gray-900 mb-2">Quick Actions</div>
            <div className="flex space-x-2">
              <button className="flex-1 bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700">
                Send Alerts
              </button>
              <button className="flex-1 border border-blue-600 text-blue-600 px-3 py-2 rounded text-sm hover:bg-blue-50">
                Schedule Meeting
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}