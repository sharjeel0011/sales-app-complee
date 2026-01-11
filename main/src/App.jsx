



// import React from 'react';
// import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// import { DashboardLayout } from './components/layout/Dashboardlayout';
// import { Dashboard } from './screens/Dashboard';
// import { Companies } from './screens/Companies';
// import { Users } from './screens/Users';
// import { Subscriptions } from './screens/Subscriptions';
// import { Analytics } from './screens/Analytics';
// import './index.css';

// function App() {
//   return (
//     <Router>
//       <DashboardLayout>
//         <Routes>
//           <Route path="/" element={<Dashboard />} />
//           <Route path="/companies" element={<Companies />} />
//           <Route path="/users" element={<Users />} />
//           <Route path="/subscriptions" element={<Subscriptions />} />
//           <Route path="/analytics" element={<Analytics />} />
//           <Route path="/settings" element={<div>Settings Page - Coming Soon</div>} />
//         </Routes>
//       </DashboardLayout>
//     </Router>
//   );
// }

// export default App;




import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { DashboardLayout } from './components/layout/Dashboardlayout';
import { Dashboard } from './screens/Dashboard';
import { Companies } from './screens/Companies';
import { Users } from './screens/Users';
import { Subscriptions } from './screens/Subscriptions';
import { Analytics } from './screens/Analytics';
import { Settings } from './screens/Settings';
import './index.css';

function App() {
  return (
    <Router>
      <DashboardLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/companies" element={<Companies />} />
          <Route path="/users" element={<Users />} />
          <Route path="/subscriptions" element={<Subscriptions />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </DashboardLayout>
    </Router>
  );
}

export default App;