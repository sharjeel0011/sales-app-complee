


// import React from 'react';
// import Layout from './Component/layout/Layout';
// import Dashboard from './pages/Dashboard';
// import UserList from './pages/users/UserList';
// import RouteList from './pages/routes/RouteList';
// import ProductList from './pages/products/ProductList';
// import KPOOrders from './pages/kpo/Orders';
// import KPOStock from './pages/kpo/Stock';
// import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// import { UserProvider } from './contexts/UserContext';
// import { CityProvider } from './contexts/CityContext';

// import Unauthorized from './pages/Unauthorized';
// import ProtectedRoute from './Component/auth/ProtectedRoute';
// import Reports from './pages/reports/Reports';
// import Settings from './pages/settings/Settings';

// function App() {
//   return (
//     <UserProvider>
//       <CityProvider>
//         <Router>
//           <Layout>
//             <Routes>
//               {/* Public Routes */}
//               <Route path="/unauthorized" element={<Unauthorized />} />

//               {/* Protected Routes */}
//               <Route path="/" element={
//                 <ProtectedRoute requiredPermission="viewDashboard">
//                   <Dashboard />
//                 </ProtectedRoute>
//               } />

//               {/* User Management - Only Company Admin */}
//               <Route path="/users" element={
//                 <ProtectedRoute requiredRole="company_admin">
//                   <UserList />
//                 </ProtectedRoute>
//               } />

//               {/* Routes - Coordinators & Managers */}
//               <Route path="/routes" element={
//                 <ProtectedRoute requiredPermission="viewRoutes">
//                   <RouteList />
//                 </ProtectedRoute>
//               } />

//               {/* Products - Company Admin & Coordinators */}
//               <Route path="/products" element={
//                 <ProtectedRoute requiredPermission="viewProducts">
//                   <ProductList />
//                 </ProtectedRoute>
//               } />

//               {/* KPO Orders - KPO & Managers */}
//               <Route path="/kpo/orders" element={
//                 <ProtectedRoute requiredPermission="viewOrders">
//                   <KPOOrders />
//                 </ProtectedRoute>
//               } />

//               {/* KPO Stock - KPO Only */}
//               <Route path="/kpo/stock" element={
//                 <ProtectedRoute requiredRole="kpo">
//                   <KPOStock />
//                 </ProtectedRoute>
//               } />
//             </Routes>
           

//           </Layout>
//         </Router>
//       </CityProvider>
//     </UserProvider>
//   );
// }

// export default App;






import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { UserProvider } from './contexts/UserContext';
import { CityProvider } from './contexts/CityContext';
import Layout from './Component/layout/Layout';
import Dashboard from './pages/Dashboard';
import UserList from './pages/users/UserList';
import RouteList from './pages/routes/RouteList';
import ProductList from './pages/products/ProductList';
import KPOOrders from './pages/kpo/Orders';
import KPOStock from './pages/kpo/Stock';
import Reports from './pages/reports/Reports';  // Update path based on your structure
import Settings from './pages/settings/Settings'; // Update path based on your structure
import Unauthorized from './pages/Unauthorized';
import ProtectedRoute from './Component/auth/ProtectedRoute';

function App() {
  return (
    <UserProvider>
      <CityProvider>
        <Router>
          <Layout>
            <Routes>
              {/* Public Routes */}
              <Route path="/unauthorized" element={<Unauthorized />} />

              {/* Protected Routes */}
              <Route path="/" element={
                <ProtectedRoute requiredPermission="viewDashboard">
                  <Dashboard />
                </ProtectedRoute>
              } />

              {/* User Management - Only Company Admin */}
              <Route path="/users" element={
                <ProtectedRoute requiredRole="company_admin">
                  <UserList />
                </ProtectedRoute>
              } />

              {/* Routes - Coordinators & Managers */}
              <Route path="/routes" element={
                <ProtectedRoute requiredPermission="viewRoutes">
                  <RouteList />
                </ProtectedRoute>
              } />

              {/* Products - Company Admin & Coordinators */}
              <Route path="/products" element={
                <ProtectedRoute requiredPermission="viewProducts">
                  <ProductList />
                </ProtectedRoute>
              } />

              {/* KPO Orders - KPO & Managers */}
              <Route path="/kpo/orders" element={
                <ProtectedRoute requiredPermission="viewOrders">
                  <KPOOrders />
                </ProtectedRoute>
              } />

              {/* KPO Stock - KPO Only */}
              <Route path="/kpo/stock" element={
                <ProtectedRoute requiredRole="kpo">
                  <KPOStock />
                </ProtectedRoute>
              } />

            
              {/* <Route path="/reports" element={
                <ProtectedRoute requiredPermission="viewReports">
                  <Reports />
                </ProtectedRoute>
              } /> */}

              {/* Settings Page */}
              {/* <Route path="/settings" element={
                <ProtectedRoute requiredPermission="manageSettings">
                  <Settings />
                </ProtectedRoute>
              } />
            </Routes> */}



  <Route path="/reports" element={
                <ProtectedRoute >
                  <Reports />
                </ProtectedRoute>
              } /> 

              {/* Settings Page */}
               <Route path="/settings" element={
                <ProtectedRoute >
                  <Settings />
                </ProtectedRoute>
              } />
            </Routes>





          </Layout>
        </Router>
      </CityProvider>
    </UserProvider>
  );
}

export default App;