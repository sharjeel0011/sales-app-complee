import React from 'react';
import { Package, Edit, Trash2, IndianRupee } from 'lucide-react';
import Badge from '../ui/Badge';

export default function ProductCard({ product, onEdit, onDelete }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
      {/* Product Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-start space-x-3">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <Package size={24} className="text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-lg text-gray-900">{product.name}</h3>
            <p className="text-gray-600 text-sm">{product.category}</p>
          </div>
        </div>
        <Badge variant={product.status === 'Active' ? 'active' : 'inactive'}>
          {product.status}
        </Badge>
      </div>

      {/* Product Details */}
      <div className="space-y-3 mb-4">
        <div className="flex justify-between">
          <span className="text-gray-600">SKU</span>
          <span className="font-medium">{product.sku}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Price</span>
          <div className="flex items-center font-medium text-green-600">
            <IndianRupee size={16} />
            {product.price}
          </div>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Stock</span>
          <span className={`font-medium ${
            product.stock < 10 ? 'text-red-600' : 'text-gray-900'
          }`}>
            {product.stock} units
          </span>
        </div>
      </div>

      {/* Cities Available */}
      <div className="mb-4">
        <div className="text-sm text-gray-600 mb-2">Available in cities:</div>
        <div className="flex flex-wrap gap-1">
          {product.cities.map((city, index) => (
            <span key={index} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
              {city}
            </span>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between pt-4 border-t">
        <div className="text-sm text-gray-500">
          Updated: {product.updatedDate}
        </div>
        <div className="flex space-x-2">
          <button 
            onClick={() => onEdit(product)}
            className="text-gray-600 hover:text-gray-800"
          >
            <Edit size={16} />
          </button>
          <button 
            onClick={() => onDelete(product.id)}
            className="text-red-600 hover:text-red-800"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}