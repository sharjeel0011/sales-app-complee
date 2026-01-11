import React, { useState } from 'react';
import { 
  MoreVertical, 
  Edit, 
  Trash2, 
  Eye,
  Mail,
  Phone,
  CheckCircle,
  XCircle,
  Shield,
  User
} from 'lucide-react';

// Mock data
const mockUsers = [
  {
    id: 1,
    name: 'Ahmed Khan',
    email: 'ahmed@alphadist.com',
    phone: '+92 300 1234567',
    role: 'booker',
    company: 'Alpha Distributors',
    status: 'active',
    lastActive: '2024-01-20',
    joinDate: '2024-01-15'
  },
  {
    id: 2,
    name: 'Ali Raza',
    email: 'ali@alphadist.com',
    phone: '+92 301 7654321',
    role: 'manager',
    company: 'Alpha Distributors',
    status: 'active',
    lastActive: '2024-01-20',
    joinDate: '2024-01-10'
  },
  {
    id: 3,
    name: 'Super Admin',
    email: 'admin@salesbooker.com',
    phone: '+92 302 9876543',
    role: 'super_admin',
    company: 'System',
    status: 'active',
    lastActive: '2024-01-20',
    joinDate: '2024-01-01'
  },
  {
    id: 4,
    name: 'Bilal Ahmed',
    email: 'bilal@betaent.com',
    phone: '+92 303 4567890',
    role: 'company_admin',
    company: 'Beta Enterprises',
    status: 'active',
    lastActive: '2024-01-19',
    joinDate: '2024-01-12'
  },
  {
    id: 5,
    name: 'Usman Ali',
    email: 'usman@gammatraders.com',
    phone: '+92 304 1239876',
    role: 'booker',
    company: 'Gamma Traders',
    status: 'inactive',
    lastActive: '2024-01-15',
    joinDate: '2024-01-08'
  }
];

export function UsersTable({ searchQuery, roleFilter, statusFilter, companyFilter }) {
  const [users] = useState(mockUsers);

  // Filter users
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.phone.includes(searchQuery);
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    const matchesCompany = companyFilter === 'all' || user.company.toLowerCase().includes(companyFilter.toLowerCase());
    
    return matchesSearch && matchesRole && matchesStatus && matchesCompany;
  });

  const getRoleIcon = (role) => {
    switch (role) {
      case 'super_admin': return <Shield className="w-4 h-4 text-red-500" />;
      case 'company_admin': return <User className="w-4 h-4 text-purple-500" />;
      case 'manager': return <User className="w-4 h-4 text-blue-500" />;
      case 'distributor': return <User className="w-4 h-4 text-green-500" />;
      case 'booker': return <User className="w-4 h-4 text-orange-500" />;
      default: return <User className="w-4 h-4 text-gray-500" />;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'super_admin': return 'bg-red-100 text-red-800';
      case 'company_admin': return 'bg-purple-100 text-purple-800';
      case 'manager': return 'bg-blue-100 text-blue-800';
      case 'distributor': return 'bg-green-100 text-green-800';
      case 'booker': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    return status === 'active' 
      ? <CheckCircle className="w-4 h-4 text-green-500" />
      : <XCircle className="w-4 h-4 text-red-500" />;
  };

  const getStatusColor = (status) => {
    return status === 'active' 
      ? 'bg-green-100 text-green-800'
      : 'bg-red-100 text-red-800';
  };

  const formatRole = (role) => {
    return role.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                User
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Role
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Company
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Last Active
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Join Date
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredUsers.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                {/* User Info */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{user.name}</div>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                      <Mail className="w-3 h-3 mr-1" />
                      {user.email}
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Phone className="w-3 h-3 mr-1" />
                      {user.phone}
                    </div>
                  </div>
                </td>

                {/* Role */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    {getRoleIcon(user.role)}
                    <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full capitalize ${getRoleColor(user.role)}`}>
                      {formatRole(user.role)}
                    </span>
                  </div>
                </td>

                {/* Company */}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {user.company}
                </td>

                {/* Status */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    {getStatusIcon(user.status)}
                    <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full capitalize ${getStatusColor(user.status)}`}>
                      {user.status}
                    </span>
                  </div>
                </td>

                {/* Last Active */}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {new Date(user.lastActive).toLocaleDateString()}
                </td>

                {/* Join Date */}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {new Date(user.joinDate).toLocaleDateString()}
                </td>

                {/* Actions */}
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex justify-end items-center space-x-2">
                    <button className="text-gray-400 hover:text-gray-600">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="text-gray-400 hover:text-blue-600">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button className="text-gray-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Empty State */}
      {filteredUsers.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500 text-lg">No users found</p>
          <p className="text-gray-400 text-sm mt-1">
            Try adjusting your search or filters
          </p>
        </div>
      )}

      {/* Pagination */}
      <div className="bg-white px-6 py-3 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing <span className="font-medium">1</span> to <span className="font-medium">{filteredUsers.length}</span> of{' '}
            <span className="font-medium">{filteredUsers.length}</span> results
          </div>
          {/* Pagination buttons will go here */}
        </div>
      </div>
    </div>
  );
}