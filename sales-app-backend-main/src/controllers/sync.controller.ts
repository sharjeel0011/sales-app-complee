// src/models/SyncQueue.model.ts

import { Schema, model, Document, Types } from 'mongoose';

export interface ISyncQueue extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  userId: Types.ObjectId;
  deviceId: string;
  
  operationsCount: number;
  successCount: number;
  failedCount: number;
  conflictCount: number;
  
  syncToken?: string;
  newSyncToken?: string;
  nextSyncToken?: string;
  
  lastSyncTime?: Date;
  
  conflictResolution?: {
    conflictId: string;
    entity: string;
    resolution: string;
    resolvedAt: Date;
  };
  
  createdAt: Date;
  updatedAt: Date;
}

const SyncQueueSchema = new Schema<ISyncQueue>({
  companyId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Company', 
    required: true 
  },
  userId: { 
    type: Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  deviceId: { 
    type: String, 
    required: true 
  },
  
  operationsCount: { type: Number, default: 0 },
  successCount: { type: Number, default: 0 },
  failedCount: { type: Number, default: 0 },
  conflictCount: { type: Number, default: 0 },
  
  syncToken: { type: String },
  newSyncToken: { type: String },
  nextSyncToken: { type: String },
  
  lastSyncTime: { type: Date },
  
  conflictResolution: {
    conflictId: { type: String },
    entity: { type: String },
    resolution: { type: String },
    resolvedAt: { type: Date }
  }
  
}, { timestamps: true });

// Indexes
SyncQueueSchema.index({ companyId: 1, userId: 1, createdAt: -1 });
SyncQueueSchema.index({ deviceId: 1, createdAt: -1 });

export default model<ISyncQueue>('SyncQueue', SyncQueueSchema);