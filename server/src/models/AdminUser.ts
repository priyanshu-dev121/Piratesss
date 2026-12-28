import { Schema, model, type Document, type Types } from 'mongoose';
import { ADMIN_ROLES, type AdminRole } from '../utils/permissions.js';

export interface IAdminUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: AdminRole;
  playerId?: Types.ObjectId | null;
  isActive: boolean;
  lastLogin?: Date | null;
  failedLoginAttempts: number;
  lockUntil?: Date | null;
  tokenVersion: number;
  passwordResetTokenHash?: string | null;
  passwordResetExpiresAt?: Date | null;
  // Optional TOTP 2FA fields (secrets/hashes strictly excluded from responses)
  twoFactorEnabled: boolean;
  twoFactorSecret?: string | null;
  twoFactorPendingSecret?: string | null;
  twoFactorRecoveryCodeHashes: string[];
  createdAt: Date;
  updatedAt: Date;
}

const adminUserSchema = new Schema<IAdminUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ADMIN_ROLES, default: 'EDITOR', required: true },
    playerId: { type: Schema.Types.ObjectId, ref: 'Player', default: null, index: true },
    isActive: { type: Boolean, default: true, index: true },
    lastLogin: { type: Date, default: null },
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    tokenVersion: { type: Number, default: 0 },
    passwordResetTokenHash: { type: String, select: false, default: null },
    passwordResetExpiresAt: { type: Date, select: false, default: null },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, select: false, default: null },
    twoFactorPendingSecret: { type: String, select: false, default: null },
    twoFactorRecoveryCodeHashes: { type: [String], select: false, default: [] },
  },
  {
    timestamps: true,
    collection: 'AdminUsers',
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        delete ret.passwordHash;
        delete ret.passwordResetTokenHash;
        delete ret.passwordResetExpiresAt;
        delete ret.twoFactorSecret;
        delete ret.twoFactorPendingSecret;
        delete ret.twoFactorRecoveryCodeHashes;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const AdminUser = model<IAdminUser>('AdminUser', adminUserSchema);
