import React, { useState } from 'react';
import { Filter, Download, AlertCircle } from 'lucide-react';
import OrderCard from '../../Component/kpo/OrderCard';
import OrderProcessing from '../../Component/kpo/OrderProcessing';
import { useUser } from '../../contexts/UserContext';

// Mock data
const mockOrders = [
  {
    id: 'ORD-001',
    bookerName: 'John Doe',
    city: 'Mumbai',
    route: 'Monday North Route',
    date: '2024-01-22',
    status: 'pending',
    subtotal: 4500,
    tax: 450,
    total: 4950,
    items: [
      { name: 'Coca Cola 750ml', price: 45, quantity: 20, total: 900 },
      { name: 'Lays Chips', price: 20, quantity: 50, total: 1000 },
      { name: 'Dairy Milk', price: 35, quantity: 30, total: 1050 }
    ]
  },
  {
    id: 'ORD-002',
    bookerName: 'Sarah Wilson',
    city: 'Delhi',
    route: 'Central City Route',
    date: '2024-01-21',
    status: 'approved',
    subtotal: 3200,
    tax: 320,
    total: 3520,
    items: [
      { name: 'Pepsi 750ml', price: 40, quantity: 25, total: 1000 },
      { name: 'Kurkure', price: 15, quantity: 40, total: 600 }
    ]
  }
];
//new update 
const statuses = ['All', 'pending', 'approved', 'rejected', 'dispatched', 'delivered'];
const cities = ['All', 'Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata'];

export default function KPOOrders() {
  const [orders, setOrders] = useState(mockOrders);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedCity, setSelectedCity] = useState('All');
  const [processingOrder, setProcessingOrder] = useState(null);
  // Inside component: new update 
const { currentUser, canAccessDistributor } = useUser();

  const filteredOrders = orders.filter(order => {
    const matchesStatus = selectedStatus === 'All' || order.status === selectedStatus;
    const matchesCity = selectedCity === 'All' || order.city === selectedCity;
    return matchesStatus && matchesCity;
  });

  const pendingCount = orders.filter(o => o.status === 'pending').length;

  const handleApprove = (orderId) => {
    setOrders(orders.map(order => 
      order.id === orderId 
        ? { ...order, status: 'approved' }
        : order
    ));
    setProcessingOrder(null);
  };

  const handleReject = (orderId) => {
    setOrders(orders.map(order => 
      order.id === orderId 
        ? { ...order, status: 'rejected' }
        : order
    ));
    setProcessingOrder(null);
  };

  const handleView = (order) => {
    setProcessingOrder(order);
  };
/// new updatw 
const accessibleOrders = mockOrders.filter(order => {
  if (currentUser.role === 'company_admin') return true;
  
  // KPO can only see orders from their assigned distributor
  if (currentUser.role === 'kpo') {
    return currentUser.assignedDistributorIds.includes(order.distributorId);
  }
  
  // Manager can see orders from their assigned distributors
  if (currentUser.role === 'manager') {
    return currentUser.assignedDistributorIds.includes(order.distributorId);
  }
  
  return true;
});

  return (
    <div>
      {/* Page Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order Processing</h1>
          <p className="text-gray-600">Review and process orders from bookers</p>
        </div>
        <div className="flex items-center space-x-3">
          {pendingCount > 0 && (
            <div className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-medium flex items-center">
              <AlertCircle size={14} className="mr-1" />
              {pendingCount} pending orders
            </div>
          )}
          <button className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center">
            <Download size={16} className="mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Order Status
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

          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              From Date
            </label>
            <input
              type="date"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* To Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              To Date
            </label>
            <input
              type="date"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Orders Grid */}
      {filteredOrders.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOrders.map(order => (
            <OrderCard
              key={order.id}
              order={order}
              onApprove={handleApprove}
              onReject={handleReject}
              onView={handleView}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-xl border">
          <div className="text-gray-400 text-lg mb-2">No orders found</div>
          <div className="text-gray-500">Try changing your filters</div>
        </div>
      )}

      {/* Order Processing Modal */}
      {processingOrder && (
        <OrderProcessing
          order={processingOrder}
          onApprove={handleApprove}
          onReject={handleReject}
          onClose={() => setProcessingOrder(null)}
        />
      )}
    </div>
  );
}