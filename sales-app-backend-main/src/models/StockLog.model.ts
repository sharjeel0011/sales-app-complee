import { Schema, model, Document, Types } from "mongoose";

export interface IStockLog extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;

  productId: Types.ObjectId;

  // Transaction
  transactionType: "in" | "out" | "adjustment" | "return";
  quantity: number;

  // Before/After
  previousStock: number;
  newStock: number;

  // Reference
  referenceType?: "order" | "purchase" | "manual";
  referenceId?: Types.ObjectId;

  // Who did this
  performedBy: Types.ObjectId;

  // Reason
  reason?: string;
  notes?: string;

  createdAt: Date;
}

const StockLogSchema = new Schema<IStockLog>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },

    transactionType: {
      type: String,
      enum: ["in", "out", "adjustment", "return"],
      required: true,
    },
    quantity: { type: Number, required: true },

    previousStock: { type: Number, required: true },
    newStock: { type: Number, required: true },

    referenceType: {
      type: String,
      enum: ["order", "purchase", "manual"],
    },
    referenceId: { type: Schema.Types.ObjectId },

    performedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },

    reason: { type: String },
    notes: { type: String },
  },
  { timestamps: true }
);

// Indexes
StockLogSchema.index({ companyId: 1, productId: 1, createdAt: -1 });
StockLogSchema.index({ productId: 1, createdAt: -1 });

export default model<IStockLog>("StockLog", StockLogSchema);
