import { Schema, model, type Document } from 'mongoose';
import { imageAssetSchema, publishFields, type IImageAsset, type PublishStatus } from './shared.js';

export const NEWS_CATEGORIES = [
  'Organisation',
  'Organisation News',
  'Player Announcement',
  'Player Announcements',
  'Tournament',
  'Tournament Updates',
  'Results',
  'Recruitment',
  'Merchandise',
  'Partnerships',
] as const;

export type NewsCategory = (typeof NEWS_CATEGORIES)[number];

export interface INewsArticle extends Document {
  title: string;
  slug: string;
  description: string;
  content: string[];
  coverImage: IImageAsset;
  category: NewsCategory;
  published: boolean;
  publishStatus: PublishStatus;
  scheduledPublishAt?: Date | null;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const newsSchema = new Schema<INewsArticle>(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, default: '', maxlength: 500 },
    content: { type: [String], default: [] },
    coverImage: { type: imageAssetSchema, default: () => ({ secure_url: '', public_id: '' }) },
    category: {
      type: String,
      enum: NEWS_CATEGORIES,
      default: 'Organisation News',
      index: true,
    },
    published: { type: Boolean, default: true, index: true },
    ...publishFields,
  },
  { timestamps: true, collection: 'News' }
);

export const NewsArticle = model<INewsArticle>('NewsArticle', newsSchema);
