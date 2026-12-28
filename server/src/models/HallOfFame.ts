import { Schema, model, type Document } from 'mongoose';
import { imageAssetSchema, publishFields, type IImageAsset, type PublishStatus } from './shared.js';

export interface IHallOfFameMember extends Document {
  slug: string;
  ign: string;
  realName: string;
  role: string;
  activeYears: string;
  biography: string;
  notableAchievements: string[];
  profileImage: IImageAsset;
  displayOrder: number;
  publishStatus: PublishStatus;
  scheduledPublishAt?: Date | null;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const hallOfFameSchema = new Schema<IHallOfFameMember>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    ign: { type: String, required: true, trim: true, maxlength: 60 },
    realName: { type: String, default: '', trim: true, maxlength: 100 },
    role: { type: String, required: true, trim: true, maxlength: 80 },
    activeYears: { type: String, default: '', trim: true, maxlength: 40 },
    biography: { type: String, default: '', maxlength: 2500 },
    notableAchievements: { type: [String], default: [] },
    profileImage: { type: imageAssetSchema, default: () => ({ secure_url: '', public_id: '' }) },
    displayOrder: { type: Number, default: 0, index: true },
    ...publishFields,
  },
  { timestamps: true, collection: 'HallOfFame' }
);

hallOfFameSchema.index({ publishStatus: 1, displayOrder: 1 });

export const HallOfFameMember = model<IHallOfFameMember>('HallOfFameMember', hallOfFameSchema);
