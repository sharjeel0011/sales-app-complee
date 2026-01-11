import React, { useState } from 'react';
import { UsersTable } from '../components/users/UsersTable';
import { UserFilters } from '../components/users/UserFilters';
import { Plus, Download, Upload } from 'lucide-react';

export function Users() {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [companyFilter, setCompanyFilter] = useState('all');

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Users</h1>
          <p className="text-gray-600">Manage all system users across companies</p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex items-center space-x-3">
          <button className="flex items-center px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            <Upload className="w-4 h-4 mr-2" />
            Export
          </button>
          <button className="flex items-center px-4 py-2 text-white bg-purple-600 rounded-lg hover:bg-purple-700">
            <Plus className="w-4 h-4 mr-2" />
            Add User
          </button>
        </div>
      </div>

      {/* Filters */}
      <UserFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        roleFilter={roleFilter}
        onRoleChange={setRoleFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        companyFilter={companyFilter}
        onCompanyChange={setCompanyFilter}
      />

      {/* Users Table */}
      <UsersTable
        searchQuery={searchQuery}
        roleFilter={roleFilter}
        statusFilter={statusFilter}
        companyFilter={companyFilter}
      />
    </div>
  );
}


