import React from 'react';
import { Navigate } from 'react-router-dom';
import { useUser } from '../../contexts/UserContext';

export default function ProtectedRoute({ 
  children, 
  requiredRole, 
  requiredPermission,
  requiredCity 
}) {
  const { currentUser, canAccessCity, hasPermission } = useUser();

  // Check role
  if (requiredRole && currentUser.role !== requiredRole) {
    return <Navigate to="/unauthorized" />;
  }

  // Check permission
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return <Navigate to="/unauthorized" />;
  }

  // Check city access
  if (requiredCity && !canAccessCity(requiredCity)) {
    return <Navigate to="/unauthorized" />;
  }

  return children;
}