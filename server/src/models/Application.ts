import { Schema, model, type Document, type Types } from 'mongoose';

export type ApplicationStatus =
  | 'pending'
  | 'under-review'
  | 'shortlisted'
  | 'approved'
  | 'rejected'
  | 'archived';

export interface IApplication extends Document {
  fullName: string;
  ign: string;
  age: number;
  gameId: string;
  preferredRole: string;
  experience: string;
  socialMedia: string;
  gameplayLink: string;
  additionalInformation: string;
  applicationStatus: ApplicationStatus;
  internalNotes: string;
  reviewedBy?: Types.ObjectId | null;
  reviewedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const applicationSchema = new Schema<IApplication>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    ign: { type: String, required: true, trim: true, maxlength: 80 },
    age: { type: Number, required: true, min: 13, max: 65 },
    gameId: { type: String, default: '', trim: true, maxlength: 60 },
    preferredRole: { type: String, required: true, trim: true, maxlength: 60, index: true },
    experience: { type: String, required: true, trim: true, maxlength: 3000 },
    socialMedia: { type: String, required: true, trim: true, maxlength: 300 },
    gameplayLink: { type: String, default: '', trim: true, maxlength: 500 },
    additionalInformation: { type: String, default: '', trim: true, maxlength: 1500 },
    applicationStatus: {
      type: String,
      enum: ['pending', 'under-review', 'shortlisted', 'approved', 'rejected', 'archived'],
      default: 'pending',
      index: true,
    },
    internalNotes: { type: String, default: '', maxlength: 3000 },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'AdminUser', default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: 'Applications' }
);

applicationSchema.index({ applicationStatus: 1, preferredRole: 1, createdAt: -1 });

export const Application = model<IApplication>('Application', applicationSchema);
