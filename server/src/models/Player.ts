import { Schema, model, type Document } from 'mongoose';
import {
  imageAssetSchema,
  publishFields,
  socialLinkSchema,
  type IImageAsset,
  type ISocialLink,
  type PublishStatus,
} from './shared.js';

export type RosterType = 'active' | 'substitute' | 'former';
export type PlayerDivision = 'boys' | 'girls';
export type PlayerRole = 'IGL' | 'Rusher' | 'Support' | 'Sniper' | 'Substitute';

export interface IPlayer extends Document {
  slug: string;
  ign: string;
  realName: string;
  division: PlayerDivision;
  profileImage: IImageAsset;
  galleryImages: IImageAsset[];
  gameplayVideos: string[];
  role: PlayerRole;
  jerseyNumber: string;
  tenure: string;
  biography: string;
  profileNotes: string[];
  socialLinks: ISocialLink[];
  rosterType: RosterType;
  status: 'active' | 'inactive';
  displayOrder: number;
  publishStatus: PublishStatus;
  scheduledPublishAt?: Date | null;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const playerSchema = new Schema<IPlayer>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    ign: { type: String, required: true, trim: true, maxlength: 60 },
    realName: { type: String, required: true, trim: true, maxlength: 100 },
    division: {
      type: String,
      enum: ['boys', 'girls'],
      default: 'boys',
      index: true,
    },
    profileImage: { type: imageAssetSchema, default: () => ({ secure_url: '', public_id: '' }) },
    galleryImages: { type: [imageAssetSchema], default: [] },
    gameplayVideos: { type: [String], default: [] },
    role: {
      type: String,
      required: true,
      enum: ['IGL', 'Rusher', 'Support', 'Sniper', 'Substitute'],
      default: 'Rusher',
    },
    jerseyNumber: { type: String, default: '—', trim: true, maxlength: 10 },
    tenure: { type: String, default: '', trim: true, maxlength: 120 },
    biography: { type: String, default: '', maxlength: 2000 },
    profileNotes: { type: [String], default: [] },
    socialLinks: { type: [socialLinkSchema], default: [] },
    rosterType: {
      type: String,
      enum: ['active', 'substitute', 'former'],
      default: 'active',
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
      index: true,
    },
    displayOrder: { type: Number, default: 0, index: true },
    ...publishFields,
  },
  { timestamps: true, collection: 'Players' }
);

playerSchema.index({ rosterType: 1, status: 1, displayOrder: 1 });

export const Player = model<IPlayer>('Player', playerSchema);
