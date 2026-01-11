import React from 'react';
import { Package, User, Calendar, IndianRupee, Check, X } from 'lucide-react';
import Badge from '../ui/Badge';

const orderStatusStyles = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  dispatched: 'bg-blue-100 text-blue-800',
  delivered: 'bg-purple-100 text-purple-800'
};

export default function OrderCard({ order, onApprove, onReject, onView }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
      {/* Order Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-semibold text-lg text-gray-900">Order #{order.id}</h3>
          <div className="flex items-center text-sm text-gray-600 mt-1">
            <User size={14} className="mr-1" />
            {order.bookerName}
            <span className="mx-2">•</span>
            <Calendar size={14} className="mr-1" />
            {order.date}
          </div>
        </div>
        <Badge variant={order.status}>
          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
        </Badge>
      </div>

      {/* Order Items */}
      <div className="mb-4">
        <div className="text-sm text-gray-600 mb-2">Items:</div>
        <div className="space-y-2">
          {order.items.slice(0, 3).map((item, index) => (
            <div key={index} className="flex justify-between text-sm">
              <span className="text-gray-700">
                {item.name} × {item.quantity}
              </span>
              <span className="font-medium flex items-center">
                <IndianRupee size={12} />
                {item.total}
              </span>
            </div>
          ))}
          {order.items.length > 3 && (
            <div className="text-sm text-gray-500">
              +{order.items.length - 3} more items
            </div>
          )}
        </div>
      </div>

      {/* Order Summary */}
      <div className="border-t pt-4 mb-4">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-gray-600">Subtotal</span>
          <span className="flex items-center">
            <IndianRupee size={12} />
            {order.subtotal}
          </span>
        </div>
        <div className="flex justify-between text-sm mb-1">
          <span className="text-gray-600">Tax</span>
          <span className="flex items-center">
            <IndianRupee size={12} />
            {order.tax}
          </span>
        </div>
        <div className="flex justify-between font-semibold text-gray-900 pt-2 border-t">
          <span>Total</span>
          <span className="flex items-center">
            <IndianRupee size={14} />
            {order.total}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between pt-4 border-t">
        <button
          onClick={() => onView(order)}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          View Details
        </button>
        
        {order.status === 'pending' && (
          <div className="flex space-x-2">
            <button
              onClick={() => onApprove(order.id)}
              className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm flex items-center hover:bg-green-200"
            >
              <Check size={14} className="mr-1" />
              Approve
            </button>
            <button
              onClick={() => onReject(order.id)}
              className="px-3 py-1 bg-red-100 text-red-700 rounded-lg text-sm flex items-center hover:bg-red-200"
            >
              <X size={14} className="mr-1" />
              Reject
            </button>
          </div>
        )}
      </div>
    </div>
  );
}