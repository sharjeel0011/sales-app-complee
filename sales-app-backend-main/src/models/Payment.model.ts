// models/Payment.model.ts

import { Schema, model, Document, Types } from "mongoose";

export interface IPayment extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;

  // Receipt Number
  receiptNumber: string;

  // Relationships
  shopId: Types.ObjectId;
  collectedBy: Types.ObjectId; // Booker
  orderId?: Types.ObjectId; // If payment for specific order

  // Amount
  amount: number;
  paymentMethod: "cash" | "card" | "bank_transfer" | "cheque";

  // Cheque details (if applicable)
  chequeNumber?: string;
  chequeDate?: Date;
  bankName?: string;

  // Card details (if applicable)
  last4Digits?: string;

  // Status
  status: "pending" | "verified" | "cleared" | "bounced";
  verifiedBy?: Types.ObjectId;
  verifiedAt?: Date;

  // Date
  paymentDate: Date;

  // Offline Sync
  offlineId?: string;
  syncStatus: "synced" | "pending";

  // Notes
  notes?: string;

  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },
    receiptNumber: { type: String, required: true, unique: true },
    shopId: { type: Schema.Types.ObjectId, ref: "Shop", required: true },
    collectedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order" },
    amount: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: ["cash", "card", "bank_transfer", "cheque"],
      required: true,
    },
    chequeNumber: { type: String },
    chequeDate: { type: Date },
    bankName: { type: String },
    last4Digits: { type: String },
    status: {
      type: String,
      enum: ["pending", "verified", "cleared", "bounced"],
      default: "pending",
    },
    verifiedBy: { type: Schema.Types.ObjectId, ref: "User" },
    verifiedAt: { type: Date },
    paymentDate: { type: Date, required: true },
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
PaymentSchema.index({ companyId: 1, receiptNumber: 1 });
PaymentSchema.index({ shopId: 1, paymentDate: -1 });
PaymentSchema.index({ collectedBy: 1, paymentDate: -1 });
PaymentSchema.index({ status: 1 });

export default model<IPayment>("Payment", PaymentSchema);
