import React, { useState } from 'react';
import { 
  MoreVertical, 
  Edit, 
  Trash2, 
  Eye,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';

// Mock data - baad mein API se replace karenge
// const [companies, setCompanies] = useState(mockCompanies);
const mockCompanies = [
  {
    id: 1,
    name: 'Alpha Distributors',
    email: 'contact@alphadist.com',
    plan: 'pro',
    status: 'active',
    users: 45,
    bookers: 28,
    joinDate: '2024-01-15',
    revenue: 75000
  },
  {
    id: 2,
    name: 'Beta Enterprises',
    email: 'info@betaent.com',
    plan: 'enterprise',
    status: 'active',
    users: 120,
    bookers: 85,
    joinDate: '2024-01-10',
    revenue: 185000
  },
  {
    id: 3,
    name: 'Gamma Traders',
    email: 'admin@gammatraders.com',
    plan: 'basic',
    status: 'trial',
    users: 8,
    bookers: 5,
    joinDate: '2024-01-20',
    revenue: 0
  },
  {
    id: 4,
    name: 'Delta Suppliers',
    email: 'hello@deltasuppliers.com',
    plan: 'pro',
    status: 'suspended',
    users: 25,
    bookers: 15,
    joinDate: '2024-01-05',
    revenue: 45000
  }
];

export function CompaniesTable({ searchQuery, statusFilter, planFilter }) {
  const [companies] = useState(mockCompanies);
  const [selectedCompany, setSelectedCompany] = useState(null);

  // Filter companies based on search and filters
  const filteredCompanies = companies.filter(company => {
    const matchesSearch = company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         company.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || company.status === statusFilter;
    const matchesPlan = planFilter === 'all' || company.plan === planFilter;
    
    return matchesSearch && matchesStatus && matchesPlan;
  });

// //new
// const addNewCompany = (newCompany) => {
//   const company = {
//     id: companies.length + 1,
//     ...newCompany,
//     users: 1, // Default 1 user (contact person)
//     bookers: 0,
//     joinDate: new Date().toISOString().split('T')[0],
//     revenue: 0
//   };
//   setCompanies(prev => [company, ...prev]);
// };

// {showAddModal && (
//   <AddCompanyModal 
//     onClose={() => setShowAddModal(false)}
//     onAddCompany={addNewCompany}
//   />
// )}
///////////

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'inactive': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'suspended': return <XCircle className="w-4 h-4 text-orange-500" />;
      case 'trial': return <Clock className="w-4 h-4 text-blue-500" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-red-100 text-red-800';
      case 'suspended': return 'bg-orange-100 text-orange-800';
      case 'trial': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlanColor = (plan) => {
    switch (plan) {
      case 'basic': return 'bg-gray-100 text-gray-800';
      case 'pro': return 'bg-purple-100 text-purple-800';
      case 'enterprise': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Company
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Plan
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Users
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Join Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Revenue
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredCompanies.map((company) => (
              <tr key={company.id} className="hover:bg-gray-50">
                {/* Company Info */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{company.name}</div>
                    <div className="text-sm text-gray-500">{company.email}</div>
                  </div>
                </td>

                {/* Plan */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full capitalize ${getPlanColor(company.plan)}`}>
                    {company.plan}
                  </span>
                </td>

                {/* Status */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    {getStatusIcon(company.status)}
                    <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full capitalize ${getStatusColor(company.status)}`}>
                      {company.status}
                    </span>
                  </div>
                </td>

                {/* Users */}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div>Total: {company.users}</div>
                  <div className="text-gray-500">Bookers: {company.bookers}</div>
                </td>

                {/* Join Date */}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {new Date(company.joinDate).toLocaleDateString()}
                </td>

                {/* Revenue */}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  ₹{company.revenue.toLocaleString()}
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
      {filteredCompanies.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500 text-lg">No companies found</p>
          <p className="text-gray-400 text-sm mt-1">
            Try adjusting your search or filters
          </p>
        </div>
      )}

      {/* Pagination (Next Step) */}
      <div className="bg-white px-6 py-3 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing <span className="font-medium">1</span> to <span className="font-medium">{filteredCompanies.length}</span> of{' '}
            <span className="font-medium">{filteredCompanies.length}</span> results
          </div>
          {/* Pagination buttons will go here */}
        </div>
      </div>
    </div>
  );
}










