import { Schema } from 'mongoose';

export interface ISocialLink {
  label: string;
  platform: 'instagram' | 'youtube' | 'x' | 'discord' | 'linkedin' | 'mail' | 'website';
  url: string;
}

export const socialLinkSchema = new Schema<ISocialLink>(
  {
    label: { type: String, required: true, trim: true, maxlength: 60 },
    platform: {
      type: String,
      required: true,
      enum: ['instagram', 'youtube', 'x', 'discord', 'linkedin', 'mail', 'website'],
    },
    url: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { _id: false }
);

export interface IImageAsset {
  secure_url: string;
  public_id: string;
}

export const imageAssetSchema = new Schema<IImageAsset>(
  {
    secure_url: { type: String, default: '', trim: true, maxlength: 1000 },
    public_id: { type: String, default: '', trim: true, maxlength: 300 },
  },
  { _id: false }
);

export type PublishStatus = 'draft' | 'published' | 'archived';

export const publishFields = {
  publishStatus: {
    type: String,
    enum: ['draft', 'published', 'archived'] as PublishStatus[],
    default: 'published' as PublishStatus,
    index: true,
  },
  scheduledPublishAt: {
    type: Date,
    default: null,
    index: true,
  },
  publishedAt: {
    type: Date,
    default: () => new Date(),
    index: true,
  },
};

/**
 * MongoDB query fragment ensuring only published and non-future-scheduled items leak publicly.
 */
export function publicVisibilityFilter(now = new Date()): Record<string, unknown> {
  return {
    publishStatus: 'published',
    $or: [{ scheduledPublishAt: null }, { scheduledPublishAt: { $lte: now } }],
  };
}
