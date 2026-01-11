// import React, { useState } from 'react';
// import { CompaniesTable } from '../components/companies/CompaniesTable';
// import { CompanyFilters } from '../components/companies/CompanyFilters';
// import { Plus, Download, Upload } from 'lucide-react';

// export function Companies() {
//   const [searchQuery, setSearchQuery] = useState('');
//   const [statusFilter, setStatusFilter] = useState('all');
//   const [planFilter, setPlanFilter] = useState('all');

//   return (
//     <div className="space-y-6">
//       {/* Page Header */}
//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-800">Companies</h1>
//           <p className="text-gray-600">Manage all registered companies</p>
//         </div>
        
//         {/* Action Buttons */}
//         <div className="flex items-center space-x-3">
//           <button className="flex items-center px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
//             <Upload className="w-4 h-4 mr-2" />
//             Export
//           </button>
//           <button className="flex items-center px-4 py-2 text-white bg-purple-600 rounded-lg hover:bg-purple-700">
//             <Plus className="w-4 h-4 mr-2" />
//             Add Company
//           </button>
//         </div>
//       </div>

//       {/* Filters */}
//       <CompanyFilters
//         searchQuery={searchQuery}
//         onSearchChange={setSearchQuery}
//         statusFilter={statusFilter}
//         onStatusChange={setStatusFilter}
//         planFilter={planFilter}
//         onPlanChange={setPlanFilter}
//       />

//       {/* Companies Table */}
//       <CompaniesTable
//         searchQuery={searchQuery}
//         statusFilter={statusFilter}
//         planFilter={planFilter}
//       />
//     </div>
//   );
// }













import React, { useState } from 'react';
import { CompaniesTable } from '../components/companies/CompaniesTable';
import { CompanyFilters } from '../components/companies/CompanyFilters';
import { AddCompanyModal } from '../components/companies/AddCompanyModal';
import { Plus, Download, Upload } from 'lucide-react';

export function Companies() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Companies</h1>
          <p className="text-gray-600">Manage all registered companies</p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex items-center space-x-3">
          <button className="flex items-center px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            <Upload className="w-4 h-4 mr-2" />
            Export
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center px-4 py-2 text-white bg-purple-600 rounded-lg hover:bg-purple-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Company
          </button>
        </div>
      </div>

      {/* Filters */}
      <CompanyFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        planFilter={planFilter}
        onPlanChange={setPlanFilter}
      />

      {/* Companies Table */}
      <CompaniesTable
        searchQuery={searchQuery}
        statusFilter={statusFilter}
        planFilter={planFilter}
      />

      {/* Add Company Modal */}
      {showAddModal && (
        <AddCompanyModal onClose={() => setShowAddModal(false)} />
      )}
    </div>
  );
}