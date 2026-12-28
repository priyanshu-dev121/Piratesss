import { Schema, model, type Document } from 'mongoose';
import {
  imageAssetSchema,
  publishFields,
  socialLinkSchema,
  type IImageAsset,
  type ISocialLink,
  type PublishStatus,
} from './shared.js';

export interface IManagementMember extends Document {
  name: string;
  designation: string;
  profileImage: IImageAsset;
  biography: string;
  socialLinks: ISocialLink[];
  status: 'active' | 'inactive';
  displayOrder: number;
  publishStatus: PublishStatus;
  scheduledPublishAt?: Date | null;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const managementSchema = new Schema<IManagementMember>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    designation: { type: String, required: true, trim: true, maxlength: 100 },
    profileImage: { type: imageAssetSchema, default: () => ({ secure_url: '', public_id: '' }) },
    biography: { type: String, default: '', maxlength: 1500 },
    socialLinks: { type: [socialLinkSchema], default: [] },
    status: { type: String, enum: ['active', 'inactive'], default: 'active', index: true },
    displayOrder: { type: Number, default: 0, index: true },
    ...publishFields,
  },
  { timestamps: true, collection: 'Management' }
);

managementSchema.index({ status: 1, displayOrder: 1 });

export const ManagementMember = model<IManagementMember>('ManagementMember', managementSchema);
