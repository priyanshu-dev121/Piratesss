import { Schema, model, type Document } from 'mongoose';
import { imageAssetSchema, publishFields, type IImageAsset, type PublishStatus } from './shared.js';

export interface IMediaItem extends Document {
  title: string;
  description: string;
  mediaType: 'image' | 'video' | 'link';
  mediaUrl: string;
  thumbnail: IImageAsset;
  category: 'highlights' | 'youtube' | 'instagram' | 'team' | 'bts' | 'announcements' | 'promo';
  published: boolean;
  displayOrder: number;
  publishStatus: PublishStatus;
  scheduledPublishAt?: Date | null;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const mediaSchema = new Schema<IMediaItem>(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, default: '', maxlength: 1200 },
    mediaType: { type: String, enum: ['image', 'video', 'link'], default: 'image' },
    mediaUrl: { type: String, default: '', trim: true, maxlength: 1000 },
    thumbnail: { type: imageAssetSchema, default: () => ({ secure_url: '', public_id: '' }) },
    category: {
      type: String,
      enum: ['highlights', 'youtube', 'instagram', 'team', 'bts', 'announcements', 'promo'],
      default: 'highlights',
      index: true,
    },
    published: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
    ...publishFields,
  },
  { timestamps: true, collection: 'Media' }
);

export const MediaItem = model<IMediaItem>('MediaItem', mediaSchema);
