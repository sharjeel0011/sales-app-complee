import { Schema, model, Document, Types } from "mongoose";

export interface INotification extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;

  // Recipient
  userId: Types.ObjectId;
  role?: string; // Send to all users with this role

  // Content
  title: string;
  message: string;
  type: "info" | "warning" | "success" | "error";

  // Action
  actionUrl?: string;
  actionLabel?: string;

  // Reference
  referenceType?: "order" | "shop" | "payment" | "attendance";
  referenceId?: Types.ObjectId;

  // Status
  isRead: boolean;
  readAt?: Date;

  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String },

    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ["info", "warning", "success", "error"],
      default: "info",
    },

    actionUrl: { type: String },
    actionLabel: { type: String },

    referenceType: {
      type: String,
      enum: ["order", "shop", "payment", "attendance"],
    },
    referenceId: { type: Schema.Types.ObjectId },

    isRead: { type: Boolean, default: false },
    readAt: { type: Date },
  },
  { timestamps: true }
);

// Indexes
NotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
NotificationSchema.index({ companyId: 1, role: 1, createdAt: -1 });

export default model<INotification>("Notification", NotificationSchema);
