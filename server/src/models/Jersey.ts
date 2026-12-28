import { Schema, model, type Document } from 'mongoose';
import { imageAssetSchema, publishFields, type IImageAsset, type PublishStatus } from './shared.js';

export interface IJersey extends Document {
  productName: string;
  slug: string;
  description: string;
  price: string;
  frontImage: IImageAsset;
  backImage: IImageAsset;
  additionalImages: IImageAsset[];
  availableSizes: string[];
  inventory: number;
  category: string;
  featured: boolean;
  availability: 'Coming Soon' | 'In Stock' | 'Pre-Order' | 'Out of Stock' | 'Archive';
  displayOrder: number;
  publishStatus: PublishStatus;
  scheduledPublishAt?: Date | null;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const jerseySchema = new Schema<IJersey>(
  {
    productName: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, default: '', maxlength: 2000 },
    price: { type: String, default: 'Price TBD', trim: true, maxlength: 40 },
    frontImage: { type: imageAssetSchema, default: () => ({ secure_url: '', public_id: '' }) },
    backImage: { type: imageAssetSchema, default: () => ({ secure_url: '', public_id: '' }) },
    additionalImages: { type: [imageAssetSchema], default: [] },
    availableSizes: { type: [String], default: ['S', 'M', 'L', 'XL', 'XXL'] },
    inventory: { type: Number, default: 0, min: 0 },
    category: { type: String, default: 'home', trim: true, maxlength: 60, index: true },
    featured: { type: Boolean, default: false, index: true },
    availability: {
      type: String,
      enum: ['Coming Soon', 'In Stock', 'Pre-Order', 'Out of Stock', 'Archive'],
      default: 'Coming Soon',
      index: true,
    },
    displayOrder: { type: Number, default: 0, index: true },
    ...publishFields,
  },
  { timestamps: true, collection: 'Jerseys' }
);

export const Jersey = model<IJersey>('Jersey', jerseySchema);
