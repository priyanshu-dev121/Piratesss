import { Schema, model, type Document, type Types } from 'mongoose';
import { imageAssetSchema, publishFields, type IImageAsset, type PublishStatus } from './shared.js';

export interface IPlayerOfTheMonth extends Document {
  playerId?: Types.ObjectId | null;
  ign: string;
  role: string;
  month: number; // 1 - 12
  year: number;
  recognitionImage: IImageAsset;
  achievementDescription: string;
  recognitionReason: string;
  publishStatus: PublishStatus;
  scheduledPublishAt?: Date | null;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const potmSchema = new Schema<IPlayerOfTheMonth>(
  {
    playerId: { type: Schema.Types.ObjectId, ref: 'Player', default: null },
    ign: { type: String, required: true, trim: true, maxlength: 60 },
    role: { type: String, required: true, trim: true, maxlength: 60 },
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true, min: 2020, max: 2100 },
    recognitionImage: { type: imageAssetSchema, default: () => ({ secure_url: '', public_id: '' }) },
    achievementDescription: { type: String, default: '', maxlength: 1200 },
    recognitionReason: { type: String, default: '', maxlength: 1200 },
    ...publishFields,
  },
  { timestamps: true, collection: 'PlayerOfTheMonth' }
);

// Prevent accidental duplicate winner for the same month/year
potmSchema.index({ year: 1, month: 1 }, { unique: true });

export const PlayerOfTheMonth = model<IPlayerOfTheMonth>('PlayerOfTheMonth', potmSchema);
