import { Schema, model, Document, Types } from "mongoose";

export interface IShop extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;

  // Basic Info
  shopName: string;
  ownerName: string;
  phone: string;
  email?: string;
  address: string;

  // Location
  location: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };

  // Assignment
  routeId?: Types.ObjectId;
  areaId?: Types.ObjectId;
  currentBookerId?: Types.ObjectId;

  // Approval
  status: "pending" | "approved" | "rejected" | "inactive";
  addedBy: Types.ObjectId; // Booker who added
  approvedBy?: Types.ObjectId; // Manager/Admin who approved
  approvedAt?: Date;
  rejectionReason?: string;

  // Business Details
  shopType?: "retail" | "wholesale" | "distributor";
  creditLimit?: number;
  outstandingBalance: number;

  // Visit Info
  lastVisitDate?: Date;
  visitCount: number;

  // Images
  shopImages: string[];

  // Meta
  notes?: string;

  createdAt: Date;
  updatedAt: Date;
}

const ShopSchema = new Schema<IShop>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    shopName: { type: String, required: true, trim: true },
    ownerName: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    email: { type: String, lowercase: true },
    address: { type: String, required: true },

    location: {
      type: { type: String, enum: ["Point"], required: true },
      coordinates: { type: [Number], required: true },
    },

    routeId: { type: Schema.Types.ObjectId, ref: "Route" },
    areaId: { type: Schema.Types.ObjectId, ref: "Area" },
    currentBookerId: { type: Schema.Types.ObjectId, ref: "User" },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "inactive"],
      default: "pending",
    },
    addedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    approvedAt: { type: Date },
    rejectionReason: { type: String },

    shopType: {
      type: String,
      enum: ["retail", "wholesale", "distributor"],
    },
    creditLimit: { type: Number, default: 0 },
    outstandingBalance: { type: Number, default: 0 },

    lastVisitDate: { type: Date },
    visitCount: { type: Number, default: 0 },

    shopImages: [{ type: String }],

    notes: { type: String },
  },
  { timestamps: true }
);

// Geospatial index
ShopSchema.index({ location: "2dsphere" });

// Other indexes
ShopSchema.index({ companyId: 1, status: 1 });
ShopSchema.index({ routeId: 1 });
ShopSchema.index({ currentBookerId: 1 });
ShopSchema.index({ addedBy: 1 });

export default model<IShop>("Shop", ShopSchema);
