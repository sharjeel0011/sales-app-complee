import { Schema, model, Document, Types } from "mongoose";

export interface IRefreshToken extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  token: string;
  expiresAt: Date;
  createdByIp?: string;
  revokedAt?: Date;
  revokedByIp?: string;
  replacedByToken?: string;
  isExpired: boolean;
  isRevoked: boolean;
  isActive: boolean;
}

const RefreshTokenSchema = new Schema<IRefreshToken>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    token: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    createdByIp: { type: String },
    revokedAt: { type: Date },
    revokedByIp: { type: String },
    replacedByToken: { type: String },
  },
  { timestamps: true }
);

// Virtual properties
RefreshTokenSchema.virtual("isExpired").get(function () {
  return Date.now() >= this.expiresAt.getTime();
});

RefreshTokenSchema.virtual("isRevoked").get(function () {
  return !!this.revokedAt;
});

RefreshTokenSchema.virtual("isActive").get(function () {
  return !this.isRevoked && !this.isExpired;
});

// Indexes
RefreshTokenSchema.index({ token: 1 });
RefreshTokenSchema.index({ userId: 1 });

export default model<IRefreshToken>("RefreshToken", RefreshTokenSchema);
