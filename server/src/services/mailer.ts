import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

export function isSmtpConfigured(): boolean {
  return Boolean(env.SMTP_HOST && env.SMTP_PORT && env.SMTP_USER && env.SMTP_PASS);
}

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
  if (!isSmtpConfigured()) {
    if (!env.isProduction) {
      console.log(`[PasswordReset] SMTP not configured. Dev reset link for ${to}: ${resetUrl}`);
    } else {
      console.warn(`[PasswordReset] SMTP not configured; unable to deliver reset link to ${to}.`);
    }
    return;
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to,
    subject: 'Pirates Esports Admin — Password Reset Request',
    text: `You requested a password reset for your Pirates Esports administrator account.\n\nReset link (valid for 30 minutes):\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
  });
}
