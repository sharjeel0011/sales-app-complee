// import React from 'react';
// import { ShieldAlert } from 'lucide-react';

// export default function Unauthorized() {
//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-50">
//       <div className="text-center">
//         <ShieldAlert size={64} className="mx-auto text-red-500 mb-6" />
//         <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
//         <p className="text-gray-600 mb-6">
//           You don't have permission to access this page.
//         </p>
//         <a
//           href="/"
//           className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
//         >
//           Go to Dashboard
//         </a>
//       </div>
//     </div>
//   );
// }


import React from 'react';
import { ShieldAlert } from 'lucide-react';

export default function Unauthorized() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <ShieldAlert size={64} className="mx-auto text-red-500 mb-6" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
        <p className="text-gray-600 mb-6">
          You don't have permission to access this page.
        </p>
        <a
          href="/"
          className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
        >
          Go to Dashboard
        </a>
      </div>
    </div>
  );
}