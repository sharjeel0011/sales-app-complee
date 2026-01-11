import React, { createContext, useState, useContext } from 'react';

// Mock current user (in real app, this comes from login)
const mockCurrentUser = {
  id: 'user1',
  name: 'Karachi KPO',
  email: 'kpo@company.com',
  role: 'company_admin',
  city: 'karachi',
  assignedDistributorIds: ['dist1'],
  assignedRouteIds: [],
  permissions: {
    viewDashboard: true,
    viewOrders: true,
    processOrders: true,
    viewStock: true,
    viewRoutes: false,
    viewProducts: false,
    viewReports: false,
    manageUsers: false,
    manageProducts: false
  }
};

const UserContext = createContext();

export function UserProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(mockCurrentUser);

  // Check if user can access specific city
  const canAccessCity = (city) => {
    if (currentUser.role === 'company_admin') return true;
    return currentUser.city === city;
  };

  // Check if user can access specific distributor
  const canAccessDistributor = (distributorId) => {
    if (currentUser.role === 'company_admin') return true;
    if (currentUser.role === 'city_coordinator') {
      // Coordinator can access all distributors in their city
      return true; // We'll need distributor city info
    }
    return currentUser.assignedDistributorIds.includes(distributorId);
  };

  // Check specific permission
  const hasPermission = (permission) => {
    return currentUser.permissions[permission] || false;
  };

  return (
    <UserContext.Provider value={{
      currentUser,
      canAccessCity,
      canAccessDistributor,
      hasPermission
    }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};