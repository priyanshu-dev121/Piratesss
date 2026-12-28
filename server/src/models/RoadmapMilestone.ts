import { Schema, model, type Document } from 'mongoose';
import { publishFields, type PublishStatus } from './shared.js';

export interface IRoadmapMilestone extends Document {
  title: string;
  description: string;
  date: string;
  status: 'completed' | 'in-progress' | 'upcoming';
  displayOrder: number;
  publishStatus: PublishStatus;
  scheduledPublishAt?: Date | null;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const roadmapSchema = new Schema<IRoadmapMilestone>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', maxlength: 1500 },
    date: { type: String, default: 'Planned', trim: true, maxlength: 60 },
    status: {
      type: String,
      enum: ['completed', 'in-progress', 'upcoming'],
      default: 'upcoming',
      index: true,
    },
    displayOrder: { type: Number, default: 0, index: true },
    ...publishFields,
  },
  { timestamps: true, collection: 'Roadmap' }
);

export const RoadmapMilestone = model<IRoadmapMilestone>('RoadmapMilestone', roadmapSchema);
