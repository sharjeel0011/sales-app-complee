// models/Order.model.ts

import { Schema, model, Document, Types } from "mongoose";

export interface IOrderItem {
  productId: Types.ObjectId;
  productName: string;
  productCode: string;
  quantity: number;
  unitPrice: number;
  discount?: number;
  taxRate?: number;
  subtotal: number;
}

export interface IOrder extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;

  // Order Details
  orderNumber: string; // Auto-generated unique

  // Relationships
  bookerId: Types.ObjectId;
  shopId: Types.ObjectId;
  routeId: Types.ObjectId;

  // Items
  items: IOrderItem[];

  // Pricing
  subtotal: number;
  discount: number;
  tax: number;
  total: number;

  // Payment
  paymentStatus: "pending" | "partial" | "paid";
  paidAmount: number;
  balanceAmount: number;
  paymentMethod?: "cash" | "card" | "bank_transfer" | "credit";

  // Status
  status: "pending" | "confirmed" | "processing" | "delivered" | "cancelled";

  // Delivery
  deliveryDate?: Date;
  deliveryStatus?: "pending" | "in_transit" | "delivered";
  deliveredBy?: Types.ObjectId;
  deliveredAt?: Date;

  // KPO Process
  kpoStatus: "pending" | "approved" | "rejected";
  kpoApprovedBy?: Types.ObjectId;
  kpoApprovedAt?: Date;
  kpoRejectionReason?: string;

  // Offline Sync
  offlineId?: string; // Mobile device local ID
  syncStatus: "synced" | "pending" | "conflict";

  // Notes
  notes?: string;
  cancellationReason?: string;

  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true },
    productCode: { type: String, required: true },
    quantity: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    taxRate: { type: Number, default: 0 },
    subtotal: { type: Number, required: true },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    orderNumber: { type: String, required: true, unique: true },

    bookerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    shopId: { type: Schema.Types.ObjectId, ref: "Shop", required: true },
    routeId: { type: Schema.Types.ObjectId, ref: "Route", required: true },

    items: [OrderItemSchema],

    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    total: { type: Number, required: true },

    paymentStatus: {
      type: String,
      enum: ["pending", "partial", "paid"],
      default: "pending",
    },
    paidAmount: { type: Number, default: 0 },
    balanceAmount: { type: Number },
    paymentMethod: {
      type: String,
      enum: ["cash", "card", "bank_transfer", "credit"],
    },

    status: {
      type: String,
      enum: ["pending", "confirmed", "processing", "delivered", "cancelled"],
      default: "pending",
    },

    deliveryDate: { type: Date },
    deliveryStatus: {
      type: String,
      enum: ["pending", "in_transit", "delivered"],
    },
    deliveredBy: { type: Schema.Types.ObjectId, ref: "User" },
    deliveredAt: { type: Date },

    kpoStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    kpoApprovedBy: { type: Schema.Types.ObjectId, ref: "User" },
    kpoApprovedAt: { type: Date },
    kpoRejectionReason: { type: String },

    offlineId: { type: String },
    syncStatus: {
      type: String,
      enum: ["synced", "pending", "conflict"],
      default: "synced",
    },

    notes: { type: String },
    cancellationReason: { type: String },
  },
  { timestamps: true }
);

// Indexes
OrderSchema.index({ companyId: 1, orderNumber: 1 });
OrderSchema.index({ shopId: 1, createdAt: -1 });
OrderSchema.index({ bookerId: 1, createdAt: -1 });
OrderSchema.index({ status: 1 });
OrderSchema.index({ kpoStatus: 1 });
OrderSchema.index({ offlineId: 1 });

export default model<IOrder>("Order", OrderSchema);
