import { Schema, model, Document, Types } from 'mongoose';

export interface IDistributor extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  
  // Basic Info
  name: string;
  code: string; // Unique code (e.g., KHI-DIST-001)
  
  // Location
  city: string; // karachi, lahore, etc.
  address: string;
  location?: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  
  // Contact
  contactPerson: string;
  phone: string;
  email?: string;
  
  // Warehouse Details
  warehouseType?: 'main' | 'sub' | 'mini';
  warehouseCapacity?: number; // in sq ft
  currentStockValue?: number;
  
  // Financial
  creditLimit?: number;
  currentBalance?: number;
  paymentTerms?: number; // days
  
  // Access Control - WHO CAN ACCESS THIS DISTRIBUTOR
  assignedKPOId?: Types.ObjectId; // Single KPO per distributor
  assignedManagerIds: Types.ObjectId[]; // Multiple managers
  assignedCityCoordinatorId?: Types.ObjectId; // City level manager
  
  // Company Admin (auto-populated from company)
  companyAdminId?: Types.ObjectId;
  
  // Route Assignment
  routesCount: number;
  
  // Performance
  totalOrders?: number;
  totalSales?: number;
  lastOrderDate?: Date;
  
  // Status
  status: 'active' | 'inactive' | 'suspended';
  isVerified: boolean;
  
  // Audit
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  
  createdAt: Date;
  updatedAt: Date;
}

const DistributorSchema = new Schema<IDistributor>({
  companyId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Company', 
    required: true,
    index: true 
  },
  
  // Basic Info
  name: { 
    type: String, 
    required: [true, 'Distributor name is required'],
    trim: true 
  },
  code: { 
    type: String, 
    required: [true, 'Distributor code is required'],
    unique: true,
    uppercase: true,
    trim: true 
  },
  
  // Location
  city: { 
    type: String, 
    required: [true, 'City is required'],
    lowercase: true,
    index: true 
  },
  address: { 
    type: String, 
    required: [true, 'Address is required'] 
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      default: [0, 0]
    }
  },
  
  // Contact
  contactPerson: { 
    type: String, 
    required: [true, 'Contact person is required'] 
  },
  phone: { 
    type: String, 
    required: [true, 'Phone is required'],
    index: true 
  },
  email: { 
    type: String, 
    lowercase: true,
    trim: true 
  },
  
  // Warehouse Details
  warehouseType: {
    type: String,
    enum: ['main', 'sub', 'mini'],
    default: 'sub'
  },
  warehouseCapacity: { type: Number },
  currentStockValue: { type: Number, default: 0 },
  
  // Financial
  creditLimit: { type: Number, default: 0 },
  currentBalance: { type: Number, default: 0 },
  paymentTerms: { type: Number, default: 30 }, // 30 days
  
  // 🔥 ACCESS CONTROL - IMPORTANT!
  assignedKPOId: { 
    type: Schema.Types.ObjectId, 
    ref: 'User',
    index: true 
  },
  assignedManagerIds: [{ 
    type: Schema.Types.ObjectId, 
    ref: 'User',
    index: true 
  }],
  assignedCityCoordinatorId: { 
    type: Schema.Types.ObjectId, 
    ref: 'User',
    index: true 
  },
  
  // Company Admin
  companyAdminId: { 
    type: Schema.Types.ObjectId, 
    ref: 'User',
    index: true 
  },
  
  // Route Assignment
  routesCount: { type: Number, default: 0 },
  
  // Performance
  totalOrders: { type: Number, default: 0 },
  totalSales: { type: Number, default: 0 },
  lastOrderDate: { type: Date },
  
  // Status
  status: { 
    type: String, 
    enum: ['active', 'inactive', 'suspended'],
    default: 'active',
    index: true 
  },
  isVerified: { type: Boolean, default: false },
  
  // Audit
  createdBy: { 
    type: Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  updatedBy: { 
    type: Schema.Types.ObjectId, 
    ref: 'User' 
  },
  
}, { 
  timestamps: true 
});

// 🔥 IMPORTANT INDEXES for Access Control Performance
DistributorSchema.index({ companyId: 1, city: 1 });
DistributorSchema.index({ companyId: 1, status: 1 });
DistributorSchema.index({ assignedKPOId: 1, status: 1 });
DistributorSchema.index({ assignedManagerIds: 1, status: 1 });
DistributorSchema.index({ assignedCityCoordinatorId: 1, status: 1 });
DistributorSchema.index({ companyAdminId: 1, status: 1 });
DistributorSchema.index({ location: '2dsphere' });

// Virtual for assignedUsers (for easier querying)
DistributorSchema.virtual('assignedUsers', {
  ref: 'User',
  localField: '_id',
  foreignField: 'assignedDistributorIds'
});

// Middleware to auto-update companyAdminId when distributor is created
DistributorSchema.pre('save', async function(next: any) {
  if (this.isNew) {
    const Company = model('Company');
    const company = await Company.findById(this.companyId);
    
    if (company && company.adminEmail) {
      const User = model('User');
      const companyAdmin = await User.findOne({ 
        companyId: this.companyId, 
        email: company.adminEmail 
      });
      
      if (companyAdmin) {
        this.companyAdminId = companyAdmin._id;
      }
    }
  }
  next();
});

// Method to get all assigned user IDs
DistributorSchema.methods.getAllAssignedUserIds = function(): Types.ObjectId[] {
  const userIds: Types.ObjectId[] = [];
  
  if (this.assignedKPOId) {
    userIds.push(this.assignedKPOId);
  }
  
  if (this.assignedManagerIds && this.assignedManagerIds.length > 0) {
    userIds.push(...this.assignedManagerIds);
  }
  
  if (this.assignedCityCoordinatorId) {
    userIds.push(this.assignedCityCoordinatorId);
  }
  
  if (this.companyAdminId) {
    userIds.push(this.companyAdminId);
  }
  
  // Remove duplicates
  return [...new Set(userIds)];
};

export default model<IDistributor>('Distributor', DistributorSchema);