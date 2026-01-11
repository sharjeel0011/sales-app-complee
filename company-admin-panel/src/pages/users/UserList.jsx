// import React, { useState } from 'react';
// import { Plus } from 'lucide-react';
// import UserFilters from '../../Component/users/UserFilters';
// import UserTable from '../../Component/users/UserTable';

// // Mock data
// const mockUsers = [
//   {
//     id: 1,
//     name: 'John Doe',
//     email: 'john@company.com',
//     role: 'Booker',
//     phone: '+91 9876543210',
//     status: 'Active',
//     joinDate: '2024-01-15'
//   },
//   {
//     id: 2,
//     name: 'Sarah Wilson',
//     email: 'sarah@company.com', 
//     role: 'Sales Coordinator',
//     phone: '+91 9876543211',
//     status: 'Active',
//     joinDate: '2024-01-10'
//   },
//   {
//     id: 3,
//     name: 'Mike Johnson',
//     email: 'mike@company.com',
//     role: 'KPO',
//     phone: '+91 9876543212',
//     status: 'Inactive',
//     joinDate: '2024-01-05'
//   }
// ];

// export default function UserList() {
//   const [users, setUsers] = useState(mockUsers);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [selectedRole, setSelectedRole] = useState('All');
//   const [selectedStatus, setSelectedStatus] = useState('All');

//   const filteredUsers = users.filter(user => {
//     const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//                          user.email.toLowerCase().includes(searchTerm.toLowerCase());
//     const matchesRole = selectedRole === 'All' || user.role === selectedRole;
//     const matchesStatus = selectedStatus === 'All' || user.status === selectedStatus;
    
//     return matchesSearch && matchesRole && matchesStatus;
//   });

//   const handleDelete = (userId) => {
//     if (window.confirm('Are you sure you want to delete this user?')) {
//       setUsers(users.filter(user => user.id !== userId));
//     }
//   };

//   const handleEdit = (user) => {
//     // Edit functionality add karenge
//     console.log('Edit user:', user);
//   };

//   return (
//     <div>
//       {/* Page Header */}
//       <div className="flex justify-between items-center mb-6">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
//           <p className="text-gray-600">Manage company users and their roles</p>
//         </div>
//         <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700 transition-colors">
//           <Plus size={20} className="mr-2" />
//           Add User
//         </button>
//       </div>

//       {/* Filters Component */}
//       <UserFilters
//         searchTerm={searchTerm}
//         onSearchChange={setSearchTerm}
//         selectedRole={selectedRole}
//         onRoleChange={setSelectedRole}
//         selectedStatus={selectedStatus}
//         onStatusChange={setSelectedStatus}
//       />

//       {/* Table Component */}
//       <UserTable
//         users={filteredUsers}
//         onEdit={handleEdit}
//         onDelete={handleDelete}
//       />

//       {/* Pagination */}
//       <div className="flex justify-between items-center mt-6">
//         <div className="text-sm text-gray-700">
//           Showing {filteredUsers.length} of {users.length} users
//         </div>
//         <div className="flex space-x-2">
//           <button className="px-3 py-1 border border-gray-300 rounded text-sm">Previous</button>
//           <button className="px-3 py-1 bg-blue-600 text-white rounded text-sm">1</button>
//           <button className="px-3 py-1 border border-gray-300 rounded text-sm">Next</button>
//         </div>
//       </div>
//     </div>
//   );
// }





import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import UserFilters from "../../Component/users/UserFilters.jsx";
import UserTable from "../../Component/users/UserTable.jsx";
import UserForm from "../../Component/users/UserForm.jsx";

// Mock data
const mockUsers = [
  {
    id: 1,
    name: 'John Doe',
    email: 'john@company.com',
    role: 'Booker',
    phone: '+91 9876543210',
    status: 'Active',
    joinDate: '2024-01-15'
  }
  // ... other users
];

export default function UserList() {
  const [users, setUsers] = useState(mockUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRole === 'All' || user.role === selectedRole;
    const matchesStatus = selectedStatus === 'All' || user.status === selectedStatus;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleDelete = (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      setUsers(users.filter(user => user.id !== userId));
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setShowForm(true);
  };

  const handleAdd = () => {
    setEditingUser(null);
    setShowForm(true);
  };

  const handleSave = (userData) => {
    if (editingUser) {
      // Update existing user
      setUsers(users.map(user => 
        user.id === editingUser.id 
          ? { ...user, ...userData, id: editingUser.id }
          : user
      ));
    } else {
      // Add new user
      const newUser = {
        ...userData,
        id: Math.max(...users.map(u => u.id)) + 1
      };
      setUsers([...users, newUser]);
    }
    setShowForm(false);
    setEditingUser(null);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingUser(null);
  };

  return (
    <div>
      {/* Page Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600">Manage company users and their roles</p>
        </div>
        <button 
          onClick={handleAdd}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Add User
        </button>
      </div>

      {/* Filters Component */}
      <UserFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedRole={selectedRole}
        onRoleChange={setSelectedRole}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
      />

      {/* Table Component */}
      <UserTable
        users={filteredUsers}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* User Form Modal */}
      {showForm && (
        <UserForm
          user={editingUser}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}

      {/* Pagination */}
      <div className="flex justify-between items-center mt-6">
        <div className="text-sm text-gray-700">
          Showing {filteredUsers.length} of {users.length} users
        </div>
        <div className="flex space-x-2">
          <button className="px-3 py-1 border border-gray-300 rounded text-sm">Previous</button>
          <button className="px-3 py-1 bg-blue-600 text-white rounded text-sm">1</button>
          <button className="px-3 py-1 border border-gray-300 rounded text-sm">Next</button>
        </div>
      </div>
    </div>
  );
}