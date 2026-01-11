import React, { useState } from 'react';
import RouteFilters from '../../Component/routes/RouteFilters';
import RouteCard from '../../Component/routes/RouteCard';
import RouteForm from '../../Component/routes/RouteForm';

// Mock data
const mockRoutes = [
  {
    id: 1,
    name: 'Monday North Route',
    area: 'North Zone',
    status: 'Active',
    totalShops: 25,
    completedShops: 18,
    assignedBookers: 3,
    daysPerWeek: 1,
    bookers: ['John Doe', 'Mike Smith'],
    pjp: ['Shop A', 'Shop B', 'Shop C']
  },
  {
    id: 2,
    name: 'Central City Route', 
    area: 'Central Zone',
    status: 'Active',
    totalShops: 18,
    completedShops: 12,
    assignedBookers: 2,
    daysPerWeek: 3,
    bookers: ['Sarah Wilson'],
    pjp: ['Shop X', 'Shop Y', 'Shop Z']
  },
  {
    id: 3,
    name: 'Weekend Special',
    area: 'South Zone',
    status: 'Inactive',
    totalShops: 15,
    completedShops: 0,
    assignedBookers: 0,
    daysPerWeek: 2,
    bookers: [],
    pjp: []
  }
];

export default function RouteList() {
  const [routes, setRoutes] = useState(mockRoutes);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedArea, setSelectedArea] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingRoute, setEditingRoute] = useState(null);

  const filteredRoutes = routes.filter(route => {
    const matchesSearch = route.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'All' || route.status === selectedStatus;
    const matchesArea = selectedArea === 'All' || route.area.includes(selectedArea);
    
    return matchesSearch && matchesStatus && matchesArea;
  });

  const handleDelete = (routeId) => {
    if (window.confirm('Are you sure you want to delete this route?')) {
      setRoutes(routes.filter(route => route.id !== routeId));
    }
  };

  const handleEdit = (route) => {
    setEditingRoute(route);
    setShowForm(true);
  };

  const handleAdd = () => {
    setEditingRoute(null);
    setShowForm(true);
  };

  const handleView = (route) => {
    // Route details view - baad mein implement karenge
    console.log('View route:', route);
  };

  const handleSave = (routeData) => {
    if (editingRoute) {
      // Update existing route
      setRoutes(routes.map(route => 
        route.id === editingRoute.id 
          ? { ...route, ...routeData, id: editingRoute.id }
          : route
      ));
    } else {
      // Add new route
      const newRoute = {
        ...routeData,
        id: Math.max(...routes.map(r => r.id)) + 1
      };
      setRoutes([...routes, newRoute]);
    }
    setShowForm(false);
    setEditingRoute(null);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingRoute(null);
  };

  return (
    <div>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Route Management</h1>
        <p className="text-gray-600">Manage sales routes and PJP assignments</p>
      </div>

      {/* Filters Component */}
      <RouteFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        selectedArea={selectedArea}
        onAreaChange={setSelectedArea}
        onAddRoute={handleAdd}
      />

      {/* Routes Grid */}
      {filteredRoutes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRoutes.map(route => (
            <RouteCard
              key={route.id}
              route={route}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onView={handleView}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-xl border">
          <div className="text-gray-400 text-lg mb-2">No routes found</div>
          <div className="text-gray-500">Create your first route to get started</div>
        </div>
      )}

      {/* Route Form Modal */}
      {showForm && (
        <RouteForm
          route={editingRoute}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}
    </div>
  );
}