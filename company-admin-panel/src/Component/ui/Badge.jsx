import React from 'react';

const variantStyles = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-red-100 text-red-800',
  booker: 'bg-blue-100 text-blue-800',
  coordinator: 'bg-purple-100 text-purple-800',
  kpo: 'bg-orange-100 text-orange-800',
  manager: 'bg-indigo-100 text-indigo-800',
  default: 'bg-gray-100 text-gray-800'
};

export default function Badge({ children, variant = 'default' }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variantStyles[variant]}`}>
      {children}
    </span>
  );
}