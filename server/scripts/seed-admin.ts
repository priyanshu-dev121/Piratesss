import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { AdminUser } from '../src/models/AdminUser.js';

dotenv.config();

/**
 * Creates or verifies the initial SUPER_ADMIN account from environment variables.
 * Never hardcodes production credentials.
 *
 * Usage:
 *   SEED_ADMIN_EMAIL="admin@domain.com" SEED_ADMIN_PASSWORD="StrongPassword!123" npm run seed:admin
 */
async function main() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME?.trim() || 'Pirates Super Admin';

  if (!email || !password) {
    console.error('❌ Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in server/.env before running.');
    process.exit(1);
  }
  if (password.length < 12) {
    console.error('❌ SEED_ADMIN_PASSWORD must be at least 12 characters long.');
    process.exit(1);
  }

  await connectDatabase();

  const existing = await AdminUser.findOne({ email });
  if (existing) {
    console.log(`ℹ️  Administrator ${email} already exists (role: ${existing.role}).`);
    await disconnectDatabase();
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await AdminUser.create({
    name,
    email,
    passwordHash,
    role: 'SUPER_ADMIN',
    isActive: true,
  });

  console.log(`✅ Created initial SUPER_ADMIN account: ${email}`);
  await disconnectDatabase();
}

main().catch((err) => {
  console.error('❌ Seed admin failed:', err.message);
  process.exit(1);
});
