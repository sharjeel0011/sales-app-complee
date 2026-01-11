// import { Schema, model, Document, Types } from "mongoose";

// export type UserRole =
//   | "super_admin"
//   | "company_admin"
//   | "manager"
//   | "kpo"
//   | "route_supervisor"
//   | "tse";

// export interface IUser extends Document {
//   _id: Types.ObjectId;

//   // Basic Info
//   name: string;
//   email: string;
//   password: string;
//   phone?: string;
//   role: UserRole;

//   // Relation with Company
//   companyId?: Types.ObjectId; // null for super_admin

//   // Role-based fields
//   kpoData?: {
//     routes: Types.ObjectId[];
//     shops: Types.ObjectId[];
//   };

//   bookerData?: {
//     routeId?: Types.ObjectId;
//     deviceId?: string;
//     attendance: {
//       date: Date;
//       checkIn?: Date;
//       checkOut?: Date;
//       location?: {
//         lat: number;
//         lng: number;
//       };
//     }[];
//   };

//   // Status
//   status: "active" | "inactive" | "suspended";
//   isVerified: boolean;

//   lastLogin?: Date;

//   // Meta
//   createdAt: Date;
//   updatedAt: Date;
// }

// const UserSchema = new Schema<IUser>(
//   {
//     name: { type: String, required: true },

//     email: {
//       type: String,
//       required: true,
//       unique: true,
//       lowercase: true,
//       trim: true,
//     },

//     password: { type: String, required: true },

//     phone: { type: String },

//     role: {
//       type: String,
//       enum: [
//         "super_admin",
//         "company_admin",
//         "manager",
//         "kpo",
//         "route_supervisor",
//         "tse",
//       ],
//       required: true,
//     },

//     // companyId -> optional for super_admin
//     companyId: {
//       type: Schema.Types.ObjectId,
//       ref: "Company",
//       default: null,
//     },

//     // KPO role data
//     kpoData: {
//       routes: [{ type: Schema.Types.ObjectId, ref: "Route" }],
//       shops: [{ type: Schema.Types.ObjectId, ref: "Shop" }],
//     },

//     // Booker / TSE data
//     bookerData: {
//       routeId: { type: Schema.Types.ObjectId, ref: "Route" },
//       deviceId: { type: String },
//       attendance: [
//         {
//           date: { type: Date, default: Date.now },
//           checkIn: Date,
//           checkOut: Date,
//           location: {
//             lat: Number,
//             lng: Number,
//           },
//         },
//       ],
//     },

//     status: {
//       type: String,
//       enum: ["active", "inactive", "suspended"],
//       default: "active",
//     },

//     isVerified: { type: Boolean, default: false },

//     lastLogin: { type: Date },
//   },
//   { timestamps: true }
// );

// // Indexes for speed
// UserSchema.index({ email: 1 });
// UserSchema.index({ companyId: 1, role: 1 });
// UserSchema.index({ role: 1 });
// UserSchema.index({ status: 1 });

// export default model<IUser>("User", UserSchema);










//new 
// src/models/User.model.ts
import { Schema, model, Document, Types } from "mongoose";

/**
 * UserRole: saare roles yahan declare karo.
 */
export type UserRole =
  | "super_admin"
  | "company_admin"
  | "city_coordinator"
  | "manager"
  | "kpo"
  | "route_supervisor"
  | "tse"; // booker

/**
 * Permission keys - tum apne hisaab se extend kar lena.
 */
export interface IUserPermissions {
  viewOrders?: boolean;
  processOrders?: boolean;
  approveOrders?: boolean;
  viewStock?: boolean;
  adjustStock?: boolean;
  viewReports?: boolean;
  manageUsers?: boolean;
  manageProducts?: boolean;
  assignRoutes?: boolean;
}

/**
 * IUser: Mongoose Document interface
 */
export interface IUser extends Document {
  _id: Types.ObjectId;

  // Basic
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: UserRole;

  // Multi-tenant
  companyId?: Types.ObjectId | null; // null for super_admin

  // Territory / assignment
  city?: string; // e.g. "karachi"
  assignedDistributorIds?: Types.ObjectId[]; // managers / kpo
  assignedRouteIds?: Types.ObjectId[]; // booker / route_supervisor
  managerId?: Types.ObjectId | null; // reporting manager

  // device & identification (booker)
  deviceId?: string;

  // Permissions
  permissions: IUserPermissions;

  // Lightweight attendance snapshot (optional)
  lastAttendance?: {
    date: string; // YYYY-MM-DD
    checkIn?: Date;
    checkOut?: Date;
    locationIn?: { lat: number; lng: number };
    locationOut?: { lat: number; lng: number };
  };

  // status & meta
  status: "active" | "inactive" | "suspended";
  isVerified: boolean;
  lastLogin?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    // Basic
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },

    phone: { type: String },

    role: {
      type: String,
      enum: [
        "super_admin",
        "company_admin",
        "city_coordinator",
        "manager",
        "kpo",
        "route_supervisor",
        "tse",
      ],
      required: true,
    },

    // Multi-tenant
    companyId: { type: Schema.Types.ObjectId, ref: "Company", default: null },

    // Territory / assignment fields
    city: { type: String, index: true }, // optional, helps city_based filtering
    assignedDistributorIds: [
      { type: Schema.Types.ObjectId, ref: "Distributor", index: true },
    ],
    assignedRouteIds: [{ type: Schema.Types.ObjectId, ref: "Route" }],
    managerId: { type: Schema.Types.ObjectId, ref: "User", default: null },

    // device
    deviceId: { type: String },

    // permissions (granular)
    permissions: {
      viewOrders: { type: Boolean, default: false },
      processOrders: { type: Boolean, default: false },
      approveOrders: { type: Boolean, default: false },
      viewStock: { type: Boolean, default: false },
      adjustStock: { type: Boolean, default: false },
      viewReports: { type: Boolean, default: false },
      manageUsers: { type: Boolean, default: false },
      manageProducts: { type: Boolean, default: false },
      assignRoutes: { type: Boolean, default: false },
    },

    // lightweight latest attendance snapshot (keep small)
    lastAttendance: {
      date: { type: String },
      checkIn: { type: Date },
      checkOut: { type: Date },
      locationIn: {
        lat: { type: Number },
        lng: { type: Number },
      },
      locationOut: {
        lat: { type: Number },
        lng: { type: Number },
      },
    },

    // status
    status: {
      type: String,
      enum: ["active", "inactive", "suspended"],
      default: "active",
    },
    isVerified: { type: Boolean, default: false },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

/**
 * Indexes - performance ke liye
 */
UserSchema.index({ email: 1 });
UserSchema.index({ companyId: 1, role: 1 });
UserSchema.index({ city: 1 });
UserSchema.index({ assignedDistributorIds: 1 });
UserSchema.index({ status: 1 });

/**
 * Helpers / hooks (example)
 * - pre save: hash password (implement in service layer)
 * - instance methods: checkPermission (implement later)
 */

export default model<IUser>("User", UserSchema);
