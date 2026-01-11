import { Schema, model, Document, Types } from "mongoose";

export interface IArea extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;

  name: string;
  code: string;
  description?: string;

  // Hierarchy
  parentAreaId?: Types.ObjectId;

  // Assignment
  managerId?: Types.ObjectId;

  status: "active" | "inactive";

  createdAt: Date;
  updatedAt: Date;
}

const AreaSchema = new Schema<IArea>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, uppercase: true },
    description: { type: String },

    parentAreaId: { type: Schema.Types.ObjectId, ref: "Area" },
    managerId: { type: Schema.Types.ObjectId, ref: "User" },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true }
);

// Compound index
AreaSchema.index({ companyId: 1, code: 1 }, { unique: true });

export default model<IArea>("Area", AreaSchema);
