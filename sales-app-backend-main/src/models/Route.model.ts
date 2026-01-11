// import { Schema, model, Document, Types } from "mongoose";

// export interface IRoute extends Document {
//   _id: Types.ObjectId;
//   companyId: Types.ObjectId;

//   routeName: string;
//   routeCode: string;

//   // Area
//   areaId: Types.ObjectId;

//   // Assignment
//   assignedTo?: Types.ObjectId; // Booker ID
//   assignedBy?: Types.ObjectId; // Who assigned (Manager/Admin)
//   assignedAt?: Date;

//   // Shops in this route
//   shops: Types.ObjectId[];

//   // Schedule (optional)
//   visitDays?: (
//     | "monday"
//     | "tuesday"
//     | "wednesday"
//     | "thursday"
//     | "friday"
//     | "saturday"
//     | "sunday"
//   )[];

//   status: "active" | "inactive";

//   createdBy: Types.ObjectId;
//   createdAt: Date;
//   updatedAt: Date;
// }

// const RouteSchema = new Schema<IRoute>(
//   {
//     companyId: {
//       type: Schema.Types.ObjectId,
//       ref: "Company",
//       required: true,
//       index: true,
//     },

//     routeName: { type: String, required: true, trim: true },
//     routeCode: { type: String, required: true, uppercase: true },

//     areaId: { type: Schema.Types.ObjectId, ref: "Area", required: true },

//     assignedTo: { type: Schema.Types.ObjectId, ref: "User" },
//     assignedBy: { type: Schema.Types.ObjectId, ref: "User" },
//     assignedAt: { type: Date },

//     shops: [{ type: Schema.Types.ObjectId, ref: "Shop" }],

//     visitDays: [
//       {
//         type: String,
//         enum: [
//           "monday",
//           "tuesday",
//           "wednesday",
//           "thursday",
//           "friday",
//           "saturday",
//           "sunday",
//         ],
//       },
//     ],

//     status: {
//       type: String,
//       enum: ["active", "inactive"],
//       default: "active",
//     },

//     createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
//   },
//   { timestamps: true }
// );

// // Indexes
// RouteSchema.index({ companyId: 1, routeCode: 1 }, { unique: true });
// RouteSchema.index({ assignedTo: 1 });
// RouteSchema.index({ areaId: 1 });

// export default model<IRoute>("Route", RouteSchema);

// src/models/Route.model.ts (Updated)

import { Schema, model, Document, Types } from 'mongoose';

export interface IRoute extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  distributorId: Types.ObjectId; // Distributor reference - IMPORTANT!
  
  // Route Info
  routeName: string;
  routeCode: string;
  
  // Location
  city: string;
  area: string;
  
  // Assignment
  assignedBookerId?: Types.ObjectId; // Booker/TSE
  assignedSupervisorId?: Types.ObjectId; // Route Supervisor
  
  // Route Details
  shopsCount: number;
  dailyTarget: number;
  
  // Performance
  totalOrders: number;
  totalSales: number;
  lastVisitDate?: Date;
  
  // Status
  status: 'active' | 'inactive' | 'maintenance';
  
  // Audit
  createdBy: Types.ObjectId;
  
  createdAt: Date;
  updatedAt: Date;
}

const RouteSchema = new Schema<IRoute>({
  companyId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Company', 
    required: true 
  },
  
  distributorId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Distributor', 
    required: true,
    index: true 
  },
  
  routeName: { type: String, required: true },
  routeCode: { type: String, required: true, unique: true },
  
  city: { type: String, required: true, index: true },
  area: { type: String, required: true },
  
  assignedBookerId: { type: Schema.Types.ObjectId, ref: 'User' },
  assignedSupervisorId: { type: Schema.Types.ObjectId, ref: 'User' },
  
  shopsCount: { type: Number, default: 0 },
  dailyTarget: { type: Number, default: 0 },
  
  totalOrders: { type: Number, default: 0 },
  totalSales: { type: Number, default: 0 },
  lastVisitDate: { type: Date },
  
  status: { 
    type: String, 
    enum: ['active', 'inactive', 'maintenance'],
    default: 'active' 
  },
  
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  
}, { timestamps: true });

// Indexes for Access Control
RouteSchema.index({ companyId: 1, distributorId: 1 });
RouteSchema.index({ assignedBookerId: 1 });
RouteSchema.index({ city: 1 });

export default model<IRoute>('Route', RouteSchema);