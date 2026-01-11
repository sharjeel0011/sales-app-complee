import React from 'react';
import { Edit, Trash2 } from 'lucide-react';
import Table from '../ui/Table';
import Badge from '../ui/Badge';

const roleVariants = {
  'Booker': 'booker',
  'Sales Coordinator': 'coordinator', 
  'KPO': 'kpo',
  'Manager': 'manager'
};

export default function UserTable({ users, onEdit, onDelete }) {
  const headers = ['User', 'Role', 'Phone', 'Status', 'Join Date', 'Actions'];

  return (
    <Table headers={headers}>
      {users.map((user) => (
        <tr key={user.id} className="hover:bg-gray-50">
          <td className="px-6 py-4">
            <div>
              <div className="font-medium text-gray-900">{user.name}</div>
              <div className="text-sm text-gray-500">{user.email}</div>
            </div>
          </td>
          <td className="px-6 py-4">
            <Badge variant={roleVariants[user.role]}>
              {user.role}
            </Badge>
          </td>
          <td className="px-6 py-4 text-sm text-gray-900">{user.phone}</td>
          <td className="px-6 py-4">
            <Badge variant={user.status.toLowerCase()}>
              {user.status}
            </Badge>
          </td>
          <td className="px-6 py-4 text-sm text-gray-900">{user.joinDate}</td>
          <td className="px-6 py-4">
            <div className="flex space-x-2">
              <button 
                className="text-blue-600 hover:text-blue-900"
                onClick={() => onEdit(user)}
              >
                <Edit size={16} />
              </button>
              <button 
                className="text-red-600 hover:text-red-900"
                onClick={() => onDelete(user.id)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </td>
        </tr>
      ))}
    </Table>
  );
}