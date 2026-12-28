import { Schema, model, type Document } from 'mongoose';
import { imageAssetSchema, publishFields, type IImageAsset, type PublishStatus } from './shared.js';

export interface IAchievement extends Document {
  tournamentName: string;
  tournamentLogo: IImageAsset;
  position: string;
  prizeMoney: string;
  tournamentDate: string;
  description: string;
  eventImages: IImageAsset[];
  featured: boolean;
  status: 'published' | 'draft';
  displayOrder: number;
  publishStatus: PublishStatus;
  scheduledPublishAt?: Date | null;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const achievementSchema = new Schema<IAchievement>(
  {
    tournamentName: { type: String, required: true, trim: true, maxlength: 150 },
    tournamentLogo: { type: imageAssetSchema, default: () => ({ secure_url: '', public_id: '' }) },
    position: { type: String, required: true, trim: true, maxlength: 80 },
    prizeMoney: { type: String, default: 'TBD', trim: true, maxlength: 80 },
    tournamentDate: { type: String, default: 'YEAR TBD', trim: true, maxlength: 60 },
    description: { type: String, default: '', maxlength: 2000 },
    eventImages: { type: [imageAssetSchema], default: [] },
    featured: { type: Boolean, default: false, index: true },
    status: { type: String, enum: ['published', 'draft'], default: 'published', index: true },
    displayOrder: { type: Number, default: 0, index: true },
    ...publishFields,
  },
  { timestamps: true, collection: 'Achievements' }
);

achievementSchema.index({ status: 1, featured: -1, displayOrder: 1 });

export const Achievement = model<IAchievement>('Achievement', achievementSchema);
