import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z.string().trim().default(''),
  CLIENT_URL: z.string().trim().default('http://localhost:5173'),
  ADMIN_URL: z.string().trim().default('http://localhost:5174'),
  CORS_ORIGINS: z.string().default('http://127.0.0.1:5173,http://127.0.0.1:5174,http://127.0.0.1:4173'),
  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET must be at least 32 characters')
    .default('dev-only-insecure-secret-change-this-in-production-env-please-64chars'),
  JWT_EXPIRES_IN: z.string().default('8h'),
  COOKIE_NAME: z.string().default('pe_admin_session'),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  COOKIE_SAMESITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  COOKIE_DOMAIN: z.string().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().trim().default(''),
  CLOUDINARY_API_KEY: z.string().trim().default(''),
  CLOUDINARY_API_SECRET: z.string().trim().default(''),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().default('Pirates Esports Security <noreply@piratesesports.com>'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('❌ Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const originSet = new Set(
  [
    parsed.data.CLIENT_URL,
    parsed.data.ADMIN_URL,
    ...parsed.data.CORS_ORIGINS.split(',').map((o) => o.trim()),
  ].filter(Boolean)
);

export const DATABASE_NAME = 'pirates_esports';

export const env = {
  ...parsed.data,
  isProduction: parsed.data.NODE_ENV === 'production',
  corsOrigins: Array.from(originSet),
  ADMIN_APP_URL: parsed.data.ADMIN_URL,
};

if (env.isProduction) {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI must be explicitly set in production.');
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 48) {
    throw new Error('JWT_SECRET must be explicitly set (48+ chars) in production.');
  }
}
