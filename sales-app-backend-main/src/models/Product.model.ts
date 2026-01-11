// models/Product.model.ts

import { Schema, model, Document, Types } from "mongoose";

export interface IProduct extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;

  // Basic Info
  productName: string;
  productCode: string; // SKU
  barcode?: string;

  // Category
  category?: string;
  subCategory?: string;
  brand?: string;

  // Pricing
  basePrice: number;
  retailPrice: number;
  wholesalePrice?: number;

  // Stock
  stockQuantity: number;
  minStockLevel?: number;
  unit: string; // pcs, box, carton, liter, kg

  // Details
  description?: string;
  specifications?: string;

  // Images
  productImages: string[];

  // Tax
  taxRate?: number; // percentage

  // Status
  status: "active" | "inactive" | "discontinued";

  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    productName: { type: String, required: true, trim: true },
    productCode: { type: String, required: true, uppercase: true },
    barcode: { type: String },

    category: { type: String, trim: true },
    subCategory: { type: String, trim: true },
    brand: { type: String, trim: true },

    basePrice: { type: Number, required: true },
    retailPrice: { type: Number, required: true },
    wholesalePrice: { type: Number },

    stockQuantity: { type: Number, default: 0 },
    minStockLevel: { type: Number, default: 10 },
    unit: { type: String, required: true },

    description: { type: String },
    specifications: { type: String },

    productImages: [{ type: String }],

    taxRate: { type: Number, default: 0 },

    status: {
      type: String,
      enum: ["active", "inactive", "discontinued"],
      default: "active",
    },

    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

// Indexes
ProductSchema.index({ companyId: 1, productCode: 1 }, { unique: true });
ProductSchema.index({ companyId: 1, status: 1 });
ProductSchema.index({ category: 1 });

export default model<IProduct>("Product", ProductSchema);
