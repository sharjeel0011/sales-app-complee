// import React, { useState } from 'react';
// import { 
//   Settings as SettingsIcon, Building, Users, Bell, 
//   CreditCard, Shield, Globe, Save, Upload 
// } from 'lucide-react';

// export default function Settings() {
//   const [activeTab, setActiveTab] = useState('company');
//   const [companyInfo, setCompanyInfo] = useState({
//     name: 'ABC Distributors Pvt. Ltd.',
//     email: 'info@abcdistributors.com',
//     phone: '+92 300 1234567',
//     address: '123 Main Street, Karachi',
//     city: 'Karachi',
//     taxNumber: 'TRN-123456789',
//     currency: 'PKR',
//     timezone: 'Asia/Karachi'
//   });

//   const [notificationSettings, setNotificationSettings] = useState({
//     emailNotifications: true,
//     lowStockAlerts: true,
//     orderAlerts: true,
//     paymentReminders: true,
//     dailyReports: false,
//     weeklyReports: true
//   });

//   const tabs = [
//     { id: 'company', name: 'Company Profile', icon: Building },
//     { id: 'users', name: 'User Management', icon: Users },
//     { id: 'notifications', name: 'Notifications', icon: Bell },
//     { id: 'billing', name: 'Billing & Tax', icon: CreditCard },
//     { id: 'security', name: 'Security', icon: Shield },
//     { id: 'preferences', name: 'Preferences', icon: Globe }
//   ];

//   const TabContent = () => {
//     switch(activeTab) {
//       case 'company':
//         return (
//           <div className="space-y-6">
//             <div>
//               <h3 className="text-lg font-medium text-gray-900 mb-4">Company Information</h3>
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
//                   <input
//                     type="text"
//                     value={companyInfo.name}
//                     onChange={(e) => setCompanyInfo({...companyInfo, name: e.target.value})}
//                     className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
//                   <input
//                     type="email"
//                     value={companyInfo.email}
//                     onChange={(e) => setCompanyInfo({...companyInfo, email: e.target.value})}
//                     className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
//                   <input
//                     type="tel"
//                     value={companyInfo.phone}
//                     onChange={(e) => setCompanyInfo({...companyInfo, phone: e.target.value})}
//                     className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Tax Number</label>
//                   <input
//                     type="text"
//                     value={companyInfo.taxNumber}
//                     onChange={(e) => setCompanyInfo({...companyInfo, taxNumber: e.target.value})}
//                     className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                   />
//                 </div>
//                 <div className="md:col-span-2">
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
//                   <textarea
//                     value={companyInfo.address}
//                     onChange={(e) => setCompanyInfo({...companyInfo, address: e.target.value})}
//                     rows="3"
//                     className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                   />
//                 </div>
//               </div>
//             </div>

//             <div>
//               <h3 className="text-lg font-medium text-gray-900 mb-4">System Preferences</h3>
//               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Currency</label>
//                   <select
//                     value={companyInfo.currency}
//                     onChange={(e) => setCompanyInfo({...companyInfo, currency: e.target.value})}
//                     className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                   >
//                     <option value="PKR">PKR - Pakistani Rupee</option>
//                     <option value="USD">USD - US Dollar</option>
//                     <option value="EUR">EUR - Euro</option>
//                     <option value="INR">INR - Indian Rupee</option>
//                   </select>
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
//                   <select
//                     value={companyInfo.timezone}
//                     onChange={(e) => setCompanyInfo({...companyInfo, timezone: e.target.value})}
//                     className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                   >
//                     <option value="Asia/Karachi">Asia/Karachi (PKT)</option>
//                     <option value="Asia/Dubai">Asia/Dubai (GST)</option>
//                     <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
//                     <option value="UTC">UTC</option>
//                   </select>
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Date Format</label>
//                   <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent">
//                     <option>DD/MM/YYYY</option>
//                     <option>MM/DD/YYYY</option>
//                     <option>YYYY-MM-DD</option>
//                   </select>
//                 </div>
//               </div>
//             </div>
//           </div>
//         );

//       case 'notifications':
//         return (
//           <div className="space-y-6">
//             <h3 className="text-lg font-medium text-gray-900">Notification Preferences</h3>
//             <div className="space-y-4">
//               {Object.entries(notificationSettings).map(([key, value]) => (
//                 <div key={key} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
//                   <div>
//                     <div className="font-medium text-gray-900">
//                       {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
//                     </div>
//                     <div className="text-sm text-gray-500">
//                       Receive notifications for {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
//                     </div>
//                   </div>
//                   <label className="relative inline-flex items-center cursor-pointer">
//                     <input
//                       type="checkbox"
//                       checked={value}
//                       onChange={() => setNotificationSettings({
//                         ...notificationSettings,
//                         [key]: !value
//                       })}
//                       className="sr-only peer"
//                     />
//                     <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
//                   </label>
//                 </div>
//               ))}
//             </div>
//           </div>
//         );

//       case 'security':
//         return (
//           <div className="space-y-6">
//             <h3 className="text-lg font-medium text-gray-900">Security Settings</h3>
            
//             <div className="bg-white border border-gray-200 rounded-lg p-6">
//               <h4 className="font-medium text-gray-900 mb-4">Password</h4>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
//                   <input
//                     type="password"
//                     className="w-full border border-gray-300 rounded-lg px-3 py-2"
//                   />
//                 </div>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
//                     <input
//                       type="password"
//                       className="w-full border border-gray-300 rounded-lg px-3 py-2"
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
//                     <input
//                       type="password"
//                       className="w-full border border-gray-300 rounded-lg px-3 py-2"
//                     />
//                   </div>
//                 </div>
//                 <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
//                   Update Password
//                 </button>
//               </div>
//             </div>

//             <div className="bg-white border border-gray-200 rounded-lg p-6">
//               <h4 className="font-medium text-gray-900 mb-4">Two-Factor Authentication</h4>
//               <div className="flex items-center justify-between">
//                 <div>
//                   <div className="font-medium text-gray-900">2FA Status</div>
//                   <div className="text-sm text-gray-500">Add an extra layer of security</div>
//                 </div>
//                 <button className="border border-blue-600 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50">
//                   Enable 2FA
//                 </button>
//               </div>
//             </div>
//           </div>
//         );

//       default:
//         return (
//           <div className="text-center py-12">
//             <SettingsIcon className="mx-auto text-gray-400 mb-4" size={48} />
//             <h3 className="text-lg font-medium text-gray-900 mb-2">Coming Soon</h3>
//             <p className="text-gray-600">This section is under development</p>
//           </div>
//         );
//     }
//   };

//   return (
//     <div>
//       {/* Page Header */}
//       <div className="flex justify-between items-center mb-6">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
//           <p className="text-gray-600">Manage your company settings and preferences</p>
//         </div>
//         <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700">
//           <Save size={20} className="mr-2" />
//           Save Changes
//         </button>
//       </div>

//       {/* Settings Layout */}
//       <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
//         <div className="flex flex-col md:flex-row">
//           {/* Sidebar Tabs */}
//           <div className="md:w-64 border-r bg-gray-50">
//             <nav className="p-4 space-y-1">
//               {tabs.map((tab) => {
//                 const Icon = tab.icon;
//                 return (
//                   <button
//                     key={tab.id}
//                     onClick={() => setActiveTab(tab.id)}
//                     className={`w-full flex items-center px-4 py-3 text-sm rounded-lg transition-colors ${
//                       activeTab === tab.id
//                         ? 'bg-blue-600 text-white'
//                         : 'text-gray-700 hover:bg-gray-100'
//                     }`}
//                   >
//                     <Icon size={18} className="mr-3" />
//                     {tab.name}
//                   </button>
//                 );
//               })}
//             </nav>
//           </div>

//           {/* Content Area */}
//           <div className="flex-1 p-6">
//             <TabContent />
//           </div>
//         </div>
//       </div>

//       {/* Danger Zone */}
//       {activeTab === 'company' && (
//         <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-6">
//           <h3 className="text-lg font-medium text-red-900 mb-2">Danger Zone</h3>
//           <p className="text-red-700 mb-4">These actions are irreversible. Please proceed with caution.</p>
//           <div className="space-y-3">
//             <button className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700">
//               Deactivate Account
//             </button>
//             <button className="border border-red-600 text-red-600 px-4 py-2 rounded-lg hover:bg-red-50">
//               Delete All Data
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }





import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, Building, Users, Bell, 
  CreditCard, Shield, Globe, Save, Upload,
  MapPin, Target, Clock, Award, Navigation,
  FileText, BarChart, Calendar
} from 'lucide-react';

export default function Settings() {
  const [activeTab, setActiveTab] = useState('fieldTeam');
  
  const tabs = [
    { id: 'fieldTeam', name: 'Field Team', icon: Users },
    { id: 'routes', name: 'Routes & Areas', icon: MapPin },
    { id: 'targets', name: 'Sales Targets', icon: Target },
    { id: 'company', name: 'Company', icon: Building },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'billing', name: 'Billing', icon: CreditCard },
  ];

  // Field Team Settings
  const [fieldSettings, setFieldSettings] = useState({
    workingHours: {
      start: '09:00',
      end: '18:00',
      breakDuration: 45
    },
    visitSettings: {
      minVisitTime: 15,
      maxVisitTime: 45,
      optimalVisitTime: 25,
      dailyTargetVisits: 15
    },
    gpsSettings: {
      trackLocation: true,
      updateInterval: 5, // minutes
      geofenceRadius: 100, // meters
      mandatoryCheckIn: true
    },
    performance: {
      minConversionRate: 60,
      targetConversionRate: 75,
      minOrderValue: 5000,
      dailyTargetAmount: 50000
    }
  });

  return (
    <div>
      {/* Page Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Field Team Settings</h1>
          <p className="text-gray-600">Configure field operations and performance parameters</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700">
          <Save size={20} className="mr-2" />
          Save Changes
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border mb-6">
        <div className="border-b">
          <nav className="flex overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon size={18} className="mr-2" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Field Team Settings Content */}
        {activeTab === 'fieldTeam' && (
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Working Hours */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                    <Clock size={20} className="mr-2" />
                    Working Hours
                  </h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
                        <input
                          type="time"
                          value={fieldSettings.workingHours.start}
                          onChange={(e) => setFieldSettings({
                            ...fieldSettings,
                            workingHours: { ...fieldSettings.workingHours, start: e.target.value }
                          })}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
                        <input
                          type="time"
                          value={fieldSettings.workingHours.end}
                          onChange={(e) => setFieldSettings({
                            ...fieldSettings,
                            workingHours: { ...fieldSettings.workingHours, end: e.target.value }
                          })}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Break Duration (minutes)
                      </label>
                      <input
                        type="number"
                        value={fieldSettings.workingHours.breakDuration}
                        onChange={(e) => setFieldSettings({
                          ...fieldSettings,
                          workingHours: { ...fieldSettings.workingHours, breakDuration: e.target.value }
                        })}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      />
                    </div>
                  </div>
                </div>

                {/* Visit Settings */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                    <Calendar size={20} className="mr-2" />
                    Visit Settings
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Daily Target Visits
                      </label>
                      <input
                        type="number"
                        value={fieldSettings.visitSettings.dailyTargetVisits}
                        onChange={(e) => setFieldSettings({
                          ...fieldSettings,
                          visitSettings: { ...fieldSettings.visitSettings, dailyTargetVisits: e.target.value }
                        })}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Min</label>
                        <input
                          type="number"
                          value={fieldSettings.visitSettings.minVisitTime}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2"
                          readOnly
                        />
                        <div className="text-xs text-gray-500 mt-1">minutes</div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Optimal</label>
                        <input
                          type="number"
                          value={fieldSettings.visitSettings.optimalVisitTime}
                          onChange={(e) => setFieldSettings({
                            ...fieldSettings,
                            visitSettings: { ...fieldSettings.visitSettings, optimalVisitTime: e.target.value }
                          })}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        />
                        <div className="text-xs text-gray-500 mt-1">minutes</div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Max</label>
                        <input
                          type="number"
                          value={fieldSettings.visitSettings.maxVisitTime}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2"
                          readOnly
                        />
                        <div className="text-xs text-gray-500 mt-1">minutes</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* GPS & Performance Settings */}
              <div className="space-y-6">
                {/* GPS Tracking */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                    <Navigation size={20} className="mr-2" />
                    GPS Tracking Settings
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">Live Location Tracking</div>
                        <div className="text-sm text-gray-500">Track booker location in real-time</div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={fieldSettings.gpsSettings.trackLocation}
                          onChange={() => setFieldSettings({
                            ...fieldSettings,
                            gpsSettings: { ...fieldSettings.gpsSettings, trackLocation: !fieldSettings.gpsSettings.trackLocation }
                          })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Location Update Interval (minutes)
                      </label>
                      <select
                        value={fieldSettings.gpsSettings.updateInterval}
                        onChange={(e) => setFieldSettings({
                          ...fieldSettings,
                          gpsSettings: { ...fieldSettings.gpsSettings, updateInterval: e.target.value }
                        })}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      >
                        <option value="1">1 minute</option>
                        <option value="5">5 minutes</option>
                        <option value="10">10 minutes</option>
                        <option value="15">15 minutes</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Shop Geofence Radius (meters)
                      </label>
                      <input
                        type="number"
                        value={fieldSettings.gpsSettings.geofenceRadius}
                        onChange={(e) => setFieldSettings({
                          ...fieldSettings,
                          gpsSettings: { ...fieldSettings.gpsSettings, geofenceRadius: e.target.value }
                        })}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      />
                    </div>
                  </div>
                </div>

                {/* Performance Targets */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                    <Target size={20} className="mr-2" />
                    Performance Targets
                  </h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Min Conversion Rate (%)
                        </label>
                        <input
                          type="number"
                          value={fieldSettings.performance.minConversionRate}
                          onChange={(e) => setFieldSettings({
                            ...fieldSettings,
                            performance: { ...fieldSettings.performance, minConversionRate: e.target.value }
                          })}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Target Conversion (%)
                        </label>
                        <input
                          type="number"
                          value={fieldSettings.performance.targetConversionRate}
                          onChange={(e) => setFieldSettings({
                            ...fieldSettings,
                            performance: { ...fieldSettings.performance, targetConversionRate: e.target.value }
                          })}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Daily Target Amount (₹)
                      </label>
                      <input
                        type="number"
                        value={fieldSettings.performance.dailyTargetAmount}
                        onChange={(e) => setFieldSettings({
                          ...fieldSettings,
                          performance: { ...fieldSettings.performance, dailyTargetAmount: e.target.value }
                        })}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Minimum Order Value (₹)
                      </label>
                      <input
                        type="number"
                        value={fieldSettings.performance.minOrderValue}
                        onChange={(e) => setFieldSettings({
                          ...fieldSettings,
                          performance: { ...fieldSettings.performance, minOrderValue: e.target.value }
                        })}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Save Section */}
            <div className="mt-8 pt-8 border-t">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-medium text-gray-900">Save Configuration</h4>
                  <p className="text-sm text-gray-600">Apply these settings to all field teams</p>
                </div>
                <div className="flex space-x-3">
                  <button className="border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50">
                    Reset to Default
                  </button>
                  <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center">
                    <Save size={18} className="mr-2" />
                    Apply Settings
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Other tabs content... */}
      </div>
    </div>
  );
}