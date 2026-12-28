import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { WebsiteSettings } from '../src/models/WebsiteSettings.js';
import { Player } from '../src/models/Player.js';
import { ManagementMember } from '../src/models/ManagementMember.js';
import { Achievement } from '../src/models/Achievement.js';
import { Jersey } from '../src/models/Jersey.js';
import { RoadmapMilestone } from '../src/models/RoadmapMilestone.js';
import { MediaItem } from '../src/models/MediaItem.js';
import { NewsArticle } from '../src/models/NewsArticle.js';
import { Sponsor } from '../src/models/Sponsor.js';

dotenv.config();

async function main() {
  await connectDatabase();

  if (!(await WebsiteSettings.exists({ key: 'default' }))) {
    await WebsiteSettings.create({ key: 'default' });
    console.log('✅ Seeded WebsiteSettings');
  }

  if ((await ManagementMember.countDocuments()) === 0) {
    await ManagementMember.insertMany([
      { name: 'Name Pending', designation: 'Founder', biography: 'Placeholder profile for Founder.', displayOrder: 1 },
      { name: 'Name Pending', designation: 'Co-Founder', biography: 'Placeholder profile for Co-Founder.', displayOrder: 2 },
      { name: 'Name Pending', designation: 'Director', biography: 'Placeholder profile for Director.', displayOrder: 3 },
      { name: 'Name Pending', designation: 'Manager', biography: 'Placeholder profile for Manager.', displayOrder: 4 },
      { name: 'Name Pending', designation: 'Team Manager', biography: 'Placeholder profile for Team Manager.', displayOrder: 5 },
      { name: 'Name Pending', designation: 'Head Coach', biography: 'Placeholder profile for Head Coach.', displayOrder: 6 },
      { name: 'Name Pending', designation: 'Social Media Manager', biography: 'Placeholder profile for Social Media Manager.', displayOrder: 7 },
      { name: 'Name Pending', designation: 'Graphic Designer', biography: 'Placeholder profile for Graphic Designer.', displayOrder: 8 },
    ]);
    console.log('✅ Seeded Management (8 slots)');
  }

  if ((await Player.countDocuments()) === 0) {
    await Player.insertMany([
      { slug: 'player-01', ign: 'PLAYER_01', realName: 'Name Pending', role: 'IGL', jerseyNumber: '01', rosterType: 'active', status: 'active', biography: 'Managed in MongoDB Atlas (pirates_esports).', displayOrder: 1 },
      { slug: 'player-02', ign: 'PLAYER_02', realName: 'Name Pending', role: 'Rusher', jerseyNumber: '02', rosterType: 'active', status: 'active', biography: 'Managed in MongoDB Atlas (pirates_esports).', displayOrder: 2 },
      { slug: 'player-03', ign: 'PLAYER_03', realName: 'Name Pending', role: 'Support', jerseyNumber: '03', rosterType: 'active', status: 'active', biography: 'Managed in MongoDB Atlas (pirates_esports).', displayOrder: 3 },
      { slug: 'player-04', ign: 'PLAYER_04', realName: 'Name Pending', role: 'Sniper', jerseyNumber: '04', rosterType: 'active', status: 'active', biography: 'Managed in MongoDB Atlas (pirates_esports).', displayOrder: 4 },
      { slug: 'sub-01', ign: 'SUB_01', realName: 'Name Pending', role: 'Substitute', jerseyNumber: '05', rosterType: 'substitute', status: 'active', biography: 'Managed in MongoDB Atlas (pirates_esports).', displayOrder: 5 },
      { slug: 'alumni-01', ign: 'ALUMNI_01', realName: 'Name Pending', role: 'Rusher', jerseyNumber: '—', rosterType: 'former', status: 'active', biography: 'Managed in MongoDB Atlas (pirates_esports).', displayOrder: 6 },
    ]);
    console.log('✅ Seeded Players (6 slots)');
  }

  if ((await Achievement.countDocuments()) === 0) {
    await Achievement.insertMany([
      { tournamentName: 'Tournament Entry 01', position: 'Placement TBD', prizeMoney: 'TBD', tournamentDate: 'YEAR TBD', description: 'Replace with verified result.', featured: true, status: 'published', displayOrder: 1 },
      { tournamentName: 'Tournament Entry 02', position: 'Placement TBD', prizeMoney: 'TBD', tournamentDate: 'YEAR TBD', description: 'Replace with verified result.', featured: false, status: 'published', displayOrder: 2 },
    ]);
    console.log('✅ Seeded Achievements');
  }

  if ((await Jersey.countDocuments()) === 0) {
    await Jersey.insertMany([
      { productName: 'Official Home Jersey', slug: 'official-home-jersey', category: 'home', price: 'Price TBD', availability: 'Coming Soon', featured: true, description: 'Editable product slot.', displayOrder: 1 },
      { productName: 'Away Jersey', slug: 'away-jersey', category: 'away', price: 'Price TBD', availability: 'Coming Soon', description: 'Editable product slot.', displayOrder: 2 },
      { productName: 'Special Edition', slug: 'special-edition', category: 'special-edition', price: 'Price TBD', availability: 'Pre-Order', description: 'Editable product slot.', displayOrder: 3 },
      { productName: 'Previous Editions', slug: 'previous-editions', category: 'home', price: 'Archive', availability: 'Archive', description: 'Historical collection slot.', displayOrder: 4 },
    ]);
    console.log('✅ Seeded Jerseys');
  }

  if ((await RoadmapMilestone.countDocuments()) === 0) {
    await RoadmapMilestone.insertMany([
      { title: 'Foundation', date: 'Completed', status: 'completed', description: 'Identity, leadership structure, and founding roster.', displayOrder: 1 },
      { title: 'Competitive Growth', date: 'In Progress', status: 'in-progress', description: 'Consistent scrims, reviews, and qualifier presence.', displayOrder: 2 },
      { title: 'Team Expansion', date: 'Planned', status: 'upcoming', description: 'Substitute depth and coaching expansion.', displayOrder: 3 },
      { title: 'Brand Development', date: 'Planned', status: 'upcoming', description: 'Editorial storytelling and official merchandise.', displayOrder: 4 },
      { title: 'Partnerships', date: 'Planned', status: 'upcoming', description: 'Strategic commercial and gear collaborations.', displayOrder: 5 },
      { title: 'National Ambitions', date: 'Future Goal', status: 'upcoming', description: 'Consistent top-tier national event presence.', displayOrder: 6 },
      { title: 'International Ambitions', date: 'Long-Term', status: 'upcoming', description: 'Global stage qualification and enduring legacy.', displayOrder: 7 },
    ]);
    console.log('✅ Seeded Roadmap (7 phases)');
  }

  if ((await MediaItem.countDocuments()) === 0) {
    await MediaItem.insertMany([
      { title: 'Tournament Highlight Reel Slot', category: 'highlights', mediaType: 'video', description: 'Editable media slot.', published: true, displayOrder: 1 },
      { title: 'Team Editorial Portrait Slot', category: 'team', mediaType: 'image', description: 'Editable media slot.', published: true, displayOrder: 2 },
      { title: 'YouTube Feature Slot', category: 'youtube', mediaType: 'link', description: 'Editable media slot.', published: true, displayOrder: 3 },
    ]);
    console.log('✅ Seeded Media');
  }

  if ((await NewsArticle.countDocuments()) === 0) {
    await NewsArticle.insertMany([
      {
        title: 'Introducing the Official Pirates Esports Digital Platform',
        slug: 'official-digital-launch',
        description: 'Database-backed hub for roster updates, achievements, merchandise, and recruitment.',
        content: ['Stored inside MongoDB Atlas (pirates_esports.News).'],
        category: 'Organisation News',
        published: true,
        publishedAt: new Date(),
      },
    ]);
    console.log('✅ Seeded News');
  }

  if ((await Sponsor.countDocuments()) === 0) {
    await Sponsor.insertMany([
      { name: 'Open Slot', description: 'Available partner placement.', status: 'active', displayOrder: 1 },
      { name: 'Open Slot', description: 'Available partner placement.', status: 'active', displayOrder: 2 },
    ]);
    console.log('✅ Seeded Sponsors');
  }

  await disconnectDatabase();
  console.log('🏁 Database seeding complete.');
}

main().catch((err) => {
  console.error('❌ Seed data failed:', err.message);
  process.exit(1);
});
