import { Schema, model, Document, Types } from "mongoose";

export interface ICompany extends Document {
  _id: Types.ObjectId;
  name: string;
  code: string;
  adminEmail: string;
  adminName: string;
  phone: string;
  address?: string;

  // Subscription
  subscriptionPlan: "free" | "basic" | "pro" | "enterprise";
  subscriptionStatus: "trial" | "active" | "suspended" | "cancelled";
  subscriptionStartDate: Date;
  subscriptionEndDate: Date;

  // Limits
  limits: {
    users: number;
    bookers: number;
    shops: number;
    products: number;
  };

  // Usage (current count)
  usage: {
    users: number;
    bookers: number;
    shops: number;
    products: number;
  };

  // Billing
  billingEmail?: string;
  billingAddress?: string;

  // Status
  status: "active" | "inactive" | "suspended";
  isVerified: boolean;

  // Meta
  logo?: string;
  website?: string;
  industry?: string;

  createdAt: Date;
  updatedAt: Date;
}

const CompanySchema = new Schema<ICompany>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true },
    adminEmail: { type: String, required: true, unique: true, lowercase: true },
    adminName: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String },

    subscriptionPlan: {
      type: String,
      enum: ["free", "basic", "pro", "enterprise"],
      default: "free",
    },
    subscriptionStatus: {
      type: String,
      enum: ["trial", "active", "suspended", "cancelled"],
      default: "trial",
    },
    subscriptionStartDate: { type: Date, default: Date.now },
    subscriptionEndDate: { type: Date },

    limits: {
      users: { type: Number, default: 10 },
      bookers: { type: Number, default: 5 },
      shops: { type: Number, default: 50 },
      products: { type: Number, default: 100 },
    },

    usage: {
      users: { type: Number, default: 0 },
      bookers: { type: Number, default: 0 },
      shops: { type: Number, default: 0 },
      products: { type: Number, default: 0 },
    },

    billingEmail: { type: String, lowercase: true },
    billingAddress: { type: String },

    status: {
      type: String,
      enum: ["active", "inactive", "suspended"],
      default: "active",
    },
    isVerified: { type: Boolean, default: false },

    logo: { type: String },
    website: { type: String },
    industry: { type: String },
  },
  { timestamps: true }
);

// Indexes
CompanySchema.index({ code: 1 });
CompanySchema.index({ adminEmail: 1 });
CompanySchema.index({ status: 1 });

export default model<ICompany>("Company", CompanySchema);
