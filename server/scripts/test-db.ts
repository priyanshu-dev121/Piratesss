import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase, getDatabaseStatus } from '../src/config/db.js';
import { DATABASE_NAME } from '../src/config/env.js';
import { Player } from '../src/models/Player.js';
import { ManagementMember } from '../src/models/ManagementMember.js';
import { Achievement } from '../src/models/Achievement.js';
import { Jersey } from '../src/models/Jersey.js';
import { RoadmapMilestone } from '../src/models/RoadmapMilestone.js';
import { MediaItem } from '../src/models/MediaItem.js';
import { NewsArticle } from '../src/models/NewsArticle.js';
import { Sponsor } from '../src/models/Sponsor.js';
import { Application } from '../src/models/Application.js';
import { WebsiteSettings } from '../src/models/WebsiteSettings.js';
import { AdminUser } from '../src/models/AdminUser.js';
import { ActivityLog } from '../src/models/ActivityLog.js';

dotenv.config();

async function verifySchemaValidationOnly() {
  console.log('\n--- Schema Validation Suite (all 12 collections) ---');
  const docs = [
    new Player({ slug: 'test-p', ign: 'TEST_IGN', realName: 'Test Player', role: 'IGL', rosterType: 'active' }),
    new ManagementMember({ name: 'Test Lead', designation: 'Founder' }),
    new Achievement({ tournamentName: 'Test Cup', position: '1st' }),
    new Jersey({ productName: 'Test Jersey', slug: 'test-jersey' }),
    new RoadmapMilestone({ title: 'Test Milestone', status: 'upcoming' }),
    new MediaItem({ title: 'Test Media', mediaType: 'image', category: 'highlights' }),
    new NewsArticle({ title: 'Test News', slug: 'test-news', category: 'Organisation' }),
    new Sponsor({ name: 'Test Sponsor', status: 'active' }),
    new Application({
      fullName: 'Test Applicant',
      ign: 'APP_TEST',
      age: 20,
      preferredRole: 'Players',
      experience: 'Testing Mongoose validation schema rules.',
      socialMedia: '@test',
    }),
    new WebsiteSettings({ key: 'test-settings' }),
    new AdminUser({
      name: 'Test Admin',
      email: 'test@example.com',
      passwordHash: '$2a$12$hashedplaceholdervalue12345678901234567890',
      role: 'EDITOR',
    }),
    new ActivityLog({
      adminId: new mongoose.Types.ObjectId(),
      action: 'TEST',
      resourceType: 'Player',
      resourceId: 'test',
    }),
  ];

  for (const doc of docs) {
    await doc.validate();
    console.log(`PASS schema: ${doc.collection.name}`);
  }

  // Ensure AdminUser.toJSON strips passwordHash
  const json = docs[10].toJSON() as Record<string, unknown>;
  if ('passwordHash' in json) {
    throw new Error('SECURITY FAILURE: passwordHash leaked in AdminUser.toJSON()');
  }
  console.log('PASS security: passwordHash excluded from AdminUser JSON output');

  // Ensure invalid Player role is rejected
  const invalidPlayer = new Player({ slug: 'bad', ign: 'BAD', realName: 'Bad', role: 'INVALID' });
  let rejected = false;
  try {
    await invalidPlayer.validate();
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error('Validation failed to reject invalid Player role');
  console.log('PASS validation: invalid Player role rejected');
}

async function main() {
  await verifySchemaValidationOnly();

  if (!process.env.MONGODB_URI) {
    console.log('\nℹ️  MONGODB_URI is not set in server/.env yet.');
    console.log('   Schema checks passed (12/12 + security + negative validation).');
    console.log('   Add your MongoDB Atlas URI to server/.env and re-run `npm --prefix server run test:db` to verify live Atlas CRUD.');
    return;
  }

  console.log('\n--- Live MongoDB Atlas Connectivity & CRUD Test ---');
  await connectDatabase();
  const status = getDatabaseStatus();
  console.log('Connection snapshot:', status);

  if (status.database !== DATABASE_NAME) {
    throw new Error(`Expected database "${DATABASE_NAME}", got "${status.database}".`);
  }
  console.log(`PASS database name: ${status.database}`);

  // CRUD round-trip on a temporary Player record, cleaned up immediately
  const slug = `atlas-smoke-${Date.now()}`;
  const created = await Player.create({
    slug,
    ign: 'SMOKE_TEST',
    realName: 'Temporary Test',
    role: 'Rusher',
    rosterType: 'substitute',
    status: 'inactive',
  });
  const read = await Player.findById(created._id).lean();
  if (!read || read.ign !== 'SMOKE_TEST') throw new Error('CRUD Read failed');
  const updated = await Player.findByIdAndUpdate(
    created._id,
    { $set: { realName: 'Updated Test' } },
    { new: true }
  ).lean();
  if (!updated || updated.realName !== 'Updated Test') throw new Error('CRUD Update failed');
  await Player.findByIdAndDelete(created._id);
  const gone = await Player.findById(created._id);
  if (gone) throw new Error('CRUD Delete failed');
  console.log('PASS CRUD round-trip: Create → Read → Update → Delete on Players');

  // Verify collection list + disconnect cleanly
  const cols = await mongoose.connection.db!.listCollections().toArray();
  console.log('Existing collections:', cols.map((c) => c.name).join(', ') || '(empty)');
  await disconnectDatabase();
  console.log('🏁 MongoDB Atlas verification completed successfully.');
}

main().catch((err) => {
  console.error('❌ Test failed:', err.message);
  process.exit(1);
});
