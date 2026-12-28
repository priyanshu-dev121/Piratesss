import { Schema, model, type Document } from 'mongoose';
import { imageAssetSchema, type IImageAsset } from './shared.js';

export interface ISponsor extends Document {
  name: string;
  logo: IImageAsset;
  website: string;
  description: string;
  status: 'active' | 'inactive';
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const sponsorSchema = new Schema<ISponsor>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    logo: { type: imageAssetSchema, default: () => ({ secure_url: '', public_id: '' }) },
    website: { type: String, default: '', trim: true, maxlength: 500 },
    description: { type: String, default: '', maxlength: 1000 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active', index: true },
    displayOrder: { type: Number, default: 0, index: true },
  },
  { timestamps: true, collection: 'Sponsors' }
);

export const Sponsor = model<ISponsor>('Sponsor', sponsorSchema);
