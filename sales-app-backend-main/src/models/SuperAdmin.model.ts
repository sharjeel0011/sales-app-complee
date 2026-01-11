// models/SuperAdmin.model.ts

import { Schema, model, Document, Types } from 'mongoose';
import bcrypt from 'bcrypt';

export interface ISuperAdmin extends Document {
  _id: Types.ObjectId;

  // Basic Info
  name: string;
  email: string;
  phone: string;
  password: string;

  // Role (always super_admin)
  role: 'super_admin';

  // Profile
  avatar?: string;

  // Security
  isActive: boolean;
  lastLogin?: Date;
  lastLoginIp?: string;

  // Two-Factor Auth (optional)
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;

  // Permissions (full access)
  permissions: string[];

  // Session Management
  fcmToken?: string;

  createdAt: Date;
  updatedAt: Date;

  // Methods
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const SuperAdminSchema = new Schema<ISuperAdmin>({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },

  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide valid email']
  },

  phone: {
    type: String,
    required: [true, 'Phone is required'],
    unique: true
  },

  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 8,
    select: false
  },

  role: {
    type: String,
    default: 'super_admin',
    immutable: true
  },

  avatar: { type: String },

  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  lastLoginIp: { type: String },

  twoFactorEnabled: { type: Boolean, default: false },
  twoFactorSecret: { type: String, select: false },

  permissions: {
    type: [String],
    default: [
      // Company Management
      'create_company',
      'view_all_companies',
      'update_company',
      'delete_company',
      'activate_company',
      'deactivate_company',

      // User Management (across all companies)
      'view_all_users',
      'create_user',
      'update_user',
      'delete_user',
      'reset_user_password',

      // Subscription Management
      'create_plan',
      'update_plan',
      'delete_plan',
      'manage_subscriptions',
      'view_billing',

      // System Management
      'view_analytics',
      'view_logs',
      'system_settings',
      'backup_data',

      // Super Admin Management
      'create_super_admin',
      'view_super_admins',
      'update_super_admin',
      'delete_super_admin'
    ]
  },

  fcmToken: { type: String },

}, { timestamps: true });

// Indexes
SuperAdminSchema.index({ email: 1 });
SuperAdminSchema.index({ phone: 1 });
SuperAdminSchema.index({ isActive: 1 });

// Hash password before save
SuperAdminSchema.pre('save', async function (next: any) {
  if (!this.isModified('password')) return next();

  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
SuperAdminSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default model<ISuperAdmin>('SuperAdmin', SuperAdminSchema);


















