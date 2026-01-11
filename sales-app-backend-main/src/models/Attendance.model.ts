// models/Attendance.model.ts

import { Schema, model, Document, Types } from "mongoose";

export interface IAttendance extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;

  userId: Types.ObjectId; // Booker
  routeId?: Types.ObjectId;

  // Check In
  checkIn: Date;
  checkInLocation: {
    type: "Point";
    coordinates: [number, number];
  };
  checkInAddress?: string;
  checkInPhoto?: string;
  checkInDeviceId?: string;

  // Check Out
  checkOut?: Date;
  checkOutLocation?: {
    type: "Point";
    coordinates: [number, number];
  };
  checkOutAddress?: string;
  checkOutPhoto?: string;

  // Duration
  workingHours?: number; // In hours

  // Daily Summary
  shopsVisited: number;
  ordersBooked: number;
  totalSales: number;
  paymentsCollected: number;

  // Offline Sync
  offlineId?: string;
  syncStatus: "synced" | "pending";

  // Notes
  notes?: string;

  createdAt: Date;
  updatedAt: Date;
}

const AttendanceSchema = new Schema<IAttendance>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    routeId: { type: Schema.Types.ObjectId, ref: "Route" },

    checkIn: { type: Date, required: true },
    checkInLocation: {
      type: { type: String, enum: ["Point"], required: true },
      coordinates: { type: [Number], required: true },
    },
    checkInAddress: { type: String },
    checkInPhoto: { type: String },
    checkInDeviceId: { type: String },

    checkOut: { type: Date },
    checkOutLocation: {
      type: { type: String, enum: ["Point"] },
      coordinates: { type: [Number] },
    },
    checkOutAddress: { type: String },
    checkOutPhoto: { type: String },

    workingHours: { type: Number },

    shopsVisited: { type: Number, default: 0 },
    ordersBooked: { type: Number, default: 0 },
    totalSales: { type: Number, default: 0 },
    paymentsCollected: { type: Number, default: 0 },

    offlineId: { type: String },
    syncStatus: {
      type: String,
      enum: ["synced", "pending"],
      default: "synced",
    },

    notes: { type: String },
  },
  { timestamps: true }
);

// Indexes
AttendanceSchema.index({ companyId: 1, userId: 1, checkIn: -1 });
AttendanceSchema.index({ userId: 1, checkIn: -1 });
AttendanceSchema.index({ checkInLocation: "2dsphere" });

export default model<IAttendance>("Attendance", AttendanceSchema);
