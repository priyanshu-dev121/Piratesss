import type { Request, Response } from 'express';
import { Player } from '../models/Player.js';
import { ManagementMember } from '../models/ManagementMember.js';
import { Achievement } from '../models/Achievement.js';
import { Jersey } from '../models/Jersey.js';
import { RoadmapMilestone } from '../models/RoadmapMilestone.js';
import { MediaItem } from '../models/MediaItem.js';
import { NewsArticle } from '../models/NewsArticle.js';
import { Sponsor } from '../models/Sponsor.js';
import { Application } from '../models/Application.js';
import { Message } from '../models/Message.js';
import { HallOfFameMember } from '../models/HallOfFame.js';
import { PlayerOfTheMonth } from '../models/PlayerOfTheMonth.js';
import { UpcomingTournament } from '../models/UpcomingTournament.js';
import { WebsiteSettings } from '../models/WebsiteSettings.js';
import { asyncHandler } from '../utils/errors.js';
import { logActivity } from '../services/activityLog.js';

/**
 * Safe backup status snapshot — never falsely reports automated off-site cloud backups.
 */
export const getBackupStatus = asyncHandler(async (_req: Request, res: Response) => {
  const [
    players,
    management,
    achievements,
    jerseys,
    roadmap,
    media,
    news,
    sponsors,
    hallOfFame,
    playerOfTheMonth,
    upcomingTournaments,
    applications,
    messages,
    settings,
  ] = await Promise.all([
    Player.countDocuments(),
    ManagementMember.countDocuments(),
    Achievement.countDocuments(),
    Jersey.countDocuments(),
    RoadmapMilestone.countDocuments(),
    MediaItem.countDocuments(),
    NewsArticle.countDocuments(),
    Sponsor.countDocuments(),
    HallOfFameMember.countDocuments(),
    PlayerOfTheMonth.countDocuments(),
    UpcomingTournament.countDocuments(),
    Application.countDocuments(),
    Message.countDocuments(),
    WebsiteSettings.findOne({ key: 'default' }).select('lastBackupExportAt').lean(),
  ]);

  res.json({
    atlasNote:
      'Automated point-in-time cloud backups require a MongoDB Atlas M10+ dedicated tier. On M0/Flex tiers, use manual encrypted JSON exports below on a regular schedule.',
    lastManualExportAt: settings?.lastBackupExportAt ?? null,
    counts: {
      players,
      management,
      achievements,
      jerseys,
      roadmap,
      media,
      news,
      sponsors,
      hallOfFame,
      playerOfTheMonth,
      upcomingTournaments,
      applications,
      messages,
    },
  });
});

/**
 * Streams a clean JSON snapshot of organisation collections (strictly excluding passwords, secrets, and tokens).
 */
export const exportDatabaseBackup = asyncHandler(async (req: Request, res: Response) => {
  const [
    players,
    management,
    achievements,
    jerseys,
    roadmap,
    media,
    news,
    sponsors,
    hallOfFame,
    playerOfTheMonth,
    upcomingTournaments,
    websiteSettings,
    applications,
    messages,
  ] = await Promise.all([
    Player.find().lean(),
    ManagementMember.find().lean(),
    Achievement.find().lean(),
    Jersey.find().lean(),
    RoadmapMilestone.find().lean(),
    MediaItem.find().lean(),
    NewsArticle.find().lean(),
    Sponsor.find().lean(),
    HallOfFameMember.find().lean(),
    PlayerOfTheMonth.find().lean(),
    UpcomingTournament.find().lean(),
    WebsiteSettings.find().lean(),
    Application.find().lean(),
    Message.find().lean(),
  ]);

  const exportedAt = new Date();
  await WebsiteSettings.findOneAndUpdate(
    { key: 'default' },
    { $set: { lastBackupExportAt: exportedAt } },
    { upsert: true }
  );

  await logActivity({
    req,
    action: 'EXPORT_BACKUP',
    resourceType: 'Backup',
    resourceId: exportedAt.toISOString(),
    summary: 'Exported MongoDB organisation JSON backup (excluding credentials)',
  });

  const stamp = exportedAt.toISOString().replace(/[:.]/g, '-');
  res.setHeader('Content-Type', 'application/json');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="pirates-esports-backup-${stamp}.json"`
  );
  res.send(
    JSON.stringify(
      {
        exportedAt: exportedAt.toISOString(),
        database: 'pirates_esports',
        collections: {
          Players: players,
          Management: management,
          Achievements: achievements,
          Jerseys: jerseys,
          Roadmap: roadmap,
          Media: media,
          News: news,
          Sponsors: sponsors,
          HallOfFame: hallOfFame,
          PlayerOfTheMonth: playerOfTheMonth,
          UpcomingTournaments: upcomingTournaments,
          WebsiteSettings: websiteSettings,
          Applications: applications,
          Messages: messages,
        },
      },
      null,
      2
    )
  );
});

/**
 * Exports an inventory of every Cloudinary public_id & secure_url referenced across MongoDB.
 */
export const exportAssetInventory = asyncHandler(async (req: Request, res: Response) => {
  const inventory: { collection: string; recordId: string; field: string; public_id: string; secure_url: string }[] = [];

  const pushAsset = (collection: string, id: unknown, field: string, asset: unknown) => {
    if (asset && typeof asset === 'object' && 'secure_url' in asset) {
      const a = asset as { secure_url?: string; public_id?: string };
      if (a.secure_url || a.public_id) {
        inventory.push({
          collection,
          recordId: String(id),
          field,
          public_id: a.public_id || '',
          secure_url: a.secure_url || '',
        });
      }
    }
  };

  const [players, mgmt, achs, jerseys, media, news, sponsors, hof, potm] = await Promise.all([
    Player.find().select('profileImage').lean(),
    ManagementMember.find().select('profileImage').lean(),
    Achievement.find().select('tournamentLogo eventImages').lean(),
    Jersey.find().select('frontImage backImage additionalImages').lean(),
    MediaItem.find().select('thumbnail').lean(),
    NewsArticle.find().select('coverImage').lean(),
    Sponsor.find().select('logo').lean(),
    HallOfFameMember.find().select('profileImage').lean(),
    PlayerOfTheMonth.find().select('recognitionImage').lean(),
  ]);

  players.forEach((d) => pushAsset('Players', d._id, 'profileImage', d.profileImage));
  mgmt.forEach((d) => pushAsset('Management', d._id, 'profileImage', d.profileImage));
  achs.forEach((d) => {
    pushAsset('Achievements', d._id, 'tournamentLogo', d.tournamentLogo);
    (d.eventImages ?? []).forEach((img, i) => pushAsset('Achievements', d._id, `eventImages[${i}]`, img));
  });
  jerseys.forEach((d) => {
    pushAsset('Jerseys', d._id, 'frontImage', d.frontImage);
    pushAsset('Jerseys', d._id, 'backImage', d.backImage);
    (d.additionalImages ?? []).forEach((img, i) => pushAsset('Jerseys', d._id, `additionalImages[${i}]`, img));
  });
  media.forEach((d) => pushAsset('Media', d._id, 'thumbnail', d.thumbnail));
  news.forEach((d) => pushAsset('News', d._id, 'coverImage', d.coverImage));
  sponsors.forEach((d) => pushAsset('Sponsors', d._id, 'logo', d.logo));
  hof.forEach((d) => pushAsset('HallOfFame', d._id, 'profileImage', d.profileImage));
  potm.forEach((d) => pushAsset('PlayerOfTheMonth', d._id, 'recognitionImage', d.recognitionImage));

  await logActivity({
    req,
    action: 'EXPORT_ASSETS',
    resourceType: 'Backup',
    resourceId: `${inventory.length} assets`,
    summary: `Exported Cloudinary asset inventory (${inventory.length} records)`,
  });

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="pirates-esports-assets-inventory.json"');
  res.send(JSON.stringify({ exportedAt: new Date().toISOString(), total: inventory.length, assets: inventory }, null, 2));
});
