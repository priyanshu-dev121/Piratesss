import { Schema, model, type Document } from 'mongoose';

export const ENQUIRY_CATEGORIES = [
  'General Enquiry',
  'Partnership',
  'Recruitment',
  'Merchandise',
  'Media',
  'Other',
] as const;

export interface IMessage extends Document {
  name: string;
  email: string;
  subject: string;
  message: string;
  type: (typeof ENQUIRY_CATEGORIES)[number] | 'general' | 'partnership' | 'press';
  status: 'unread' | 'read' | 'resolved' | 'archived';
  internalNotes: string;
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 160 },
    subject: { type: String, required: true, trim: true, maxlength: 180 },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    type: {
      type: String,
      enum: [...ENQUIRY_CATEGORIES, 'general', 'partnership', 'press'],
      default: 'General Enquiry',
      index: true,
    },
    status: {
      type: String,
      enum: ['unread', 'read', 'resolved', 'archived'],
      default: 'unread',
      index: true,
    },
    internalNotes: { type: String, default: '', maxlength: 2000 },
  },
  { timestamps: true, collection: 'Messages' }
);

export const Message = model<IMessage>('Message', messageSchema);
