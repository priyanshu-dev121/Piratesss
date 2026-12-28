import { Schema, model, type Document, type Types } from 'mongoose';

export interface IActivityLog extends Document {
  adminId: Types.ObjectId;
  action: string;
  resourceType: string;
  resourceId: string;
  timestamp: Date;
  summary?: string;
}

const activityLogSchema = new Schema<IActivityLog>(
  {
    adminId: { type: Schema.Types.ObjectId, ref: 'AdminUser', required: true, index: true },
    action: { type: String, required: true, index: true },
    resourceType: { type: String, required: true, index: true },
    resourceId: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now, index: true },
    summary: { type: String, default: '', maxlength: 400 },
  },
  { timestamps: false, collection: 'ActivityLogs' }
);

activityLogSchema.index({ timestamp: -1 });

export const ActivityLog = model<IActivityLog>('ActivityLogs', activityLogSchema);
