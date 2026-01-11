import { Schema, model, Document, Types } from "mongoose";

export interface IShopAssignment extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;

  shopId: Types.ObjectId;

  // Assignment details
  assignedTo: Types.ObjectId; // Current booker
  assignedBy: Types.ObjectId; // Who assigned (Manager/Admin)
  assignedAt: Date;

  // Previous assignment (for history)
  previousAssignee?: Types.ObjectId;

  // Status
  status: "active" | "revoked" | "transferred";

  // Transfer info (if transferred)
  transferredTo?: Types.ObjectId;
  transferredBy?: Types.ObjectId;
  transferredAt?: Date;
  transferReason?: string;

  // Notes
  notes?: string;

  createdAt: Date;
  updatedAt: Date;
}

const ShopAssignmentSchema = new Schema<IShopAssignment>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    shopId: { type: Schema.Types.ObjectId, ref: "Shop", required: true },

    assignedTo: { type: Schema.Types.ObjectId, ref: "User", required: true },
    assignedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    assignedAt: { type: Date, default: Date.now },

    previousAssignee: { type: Schema.Types.ObjectId, ref: "User" },

    status: {
      type: String,
      enum: ["active", "revoked", "transferred"],
      default: "active",
    },

    transferredTo: { type: Schema.Types.ObjectId, ref: "User" },
    transferredBy: { type: Schema.Types.ObjectId, ref: "User" },
    transferredAt: { type: Date },
    transferReason: { type: String },

    notes: { type: String },
  },
  { timestamps: true }
);

// Indexes
ShopAssignmentSchema.index({ companyId: 1, shopId: 1, status: 1 });
ShopAssignmentSchema.index({ assignedTo: 1, status: 1 });

export default model<IShopAssignment>("ShopAssignment", ShopAssignmentSchema);
