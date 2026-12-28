import type { Request, Response } from 'express';
import { Player } from '../models/Player.js';
import { ManagementMember } from '../models/ManagementMember.js';
import { Achievement } from '../models/Achievement.js';
import { Jersey } from '../models/Jersey.js';
import { RoadmapMilestone } from '../models/RoadmapMilestone.js';
import { MediaItem } from '../models/MediaItem.js';
import { NewsArticle } from '../models/NewsArticle.js';
import { Sponsor } from '../models/Sponsor.js';
import { HallOfFameMember } from '../models/HallOfFame.js';
import { PlayerOfTheMonth } from '../models/PlayerOfTheMonth.js';
import { UpcomingTournament } from '../models/UpcomingTournament.js';
import { WebsiteSettings } from '../models/WebsiteSettings.js';
import { publicVisibilityFilter } from '../models/shared.js';
import { AppError, asyncHandler } from '../utils/errors.js';

function getPagination(query: Request['query']) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 50));
  return { page, limit, skip: (page - 1) * limit };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const getPublicSettings = asyncHandler(async (_req: Request, res: Response) => {
  const existing = await WebsiteSettings.findOne({ key: 'default' }).lean();
  const settings = existing ?? (await WebsiteSettings.create({ key: 'default' })).toObject();
  res.json({ settings });
});

export const getPublicPlayers = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPagination(req.query);
  const settings = await WebsiteSettings.findOne({ key: 'default' })
    .select('sectionVisibility.girlsRoster')
    .lean();
  const girlsEnabled = Boolean(settings?.sectionVisibility?.girlsRoster);

  const filter: Record<string, unknown> = { status: 'active', ...publicVisibilityFilter() };
  const divisionParam = typeof req.query.division === 'string' ? req.query.division : undefined;
  if (!girlsEnabled) {
    filter.division = { $ne: 'girls' };
  } else if (divisionParam && ['boys', 'girls'].includes(divisionParam)) {
    filter.division = divisionParam === 'boys' ? { $ne: 'girls' } : 'girls';
  }

  const rosterType = typeof req.query.rosterType === 'string' ? req.query.rosterType : req.query.status;
  if (typeof rosterType === 'string' && ['active', 'substitute', 'former'].includes(rosterType)) {
    filter.rosterType = rosterType;
  }
  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const q = escapeRegex(req.query.search.trim());
    filter.$and = [{ $or: [{ ign: { $regex: q, $options: 'i' } }, { realName: { $regex: q, $options: 'i' } }] }];
  }

  const [items, total] = await Promise.all([
    Player.find(filter).sort({ displayOrder: 1, createdAt: 1 }).skip(skip).limit(limit).lean(),
    Player.countDocuments(filter),
  ]);
  res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const getPublicPlayerBySlug = asyncHandler(async (req: Request, res: Response) => {
  const player = await Player.findOne({
    slug: req.params.slug,
    status: 'active',
    ...publicVisibilityFilter(),
  }).lean();
  if (!player) throw new AppError(404, 'Player not found.');
  if (player.division === 'girls') {
    const settings = await WebsiteSettings.findOne({ key: 'default' })
      .select('sectionVisibility.girlsRoster')
      .lean();
    if (!settings?.sectionVisibility?.girlsRoster) {
      throw new AppError(404, 'Player not found.');
    }
  }
  res.json({ item: player });
});

export const getPublicManagement = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter: Record<string, unknown> = { status: 'active', ...publicVisibilityFilter() };
  const [items, total] = await Promise.all([
    ManagementMember.find(filter).sort({ displayOrder: 1, createdAt: 1 }).skip(skip).limit(limit).lean(),
    ManagementMember.countDocuments(filter),
  ]);
  res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const getPublicAchievements = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter: Record<string, unknown> = { status: 'published', ...publicVisibilityFilter() };
  if (req.query.featured === 'true') filter.featured = true;

  const [items, total] = await Promise.all([
    Achievement.find(filter).sort({ displayOrder: 1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    Achievement.countDocuments(filter),
  ]);
  res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const getPublicJerseys = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter: Record<string, unknown> = { ...publicVisibilityFilter() };
  if (typeof req.query.category === 'string' && req.query.category !== 'all') {
    filter.category = req.query.category;
  }
  if (req.query.featured === 'true') filter.featured = true;

  const [items, total] = await Promise.all([
    Jersey.find(filter).sort({ displayOrder: 1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    Jersey.countDocuments(filter),
  ]);
  res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const getPublicRoadmap = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter: Record<string, unknown> = { ...publicVisibilityFilter() };
  if (typeof req.query.status === 'string' && ['completed', 'in-progress', 'upcoming'].includes(req.query.status)) {
    filter.status = req.query.status;
  }

  const [items, total] = await Promise.all([
    RoadmapMilestone.find(filter).sort({ displayOrder: 1, createdAt: 1 }).skip(skip).limit(limit).lean(),
    RoadmapMilestone.countDocuments(filter),
  ]);
  res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const getPublicMedia = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter: Record<string, unknown> = { published: true, ...publicVisibilityFilter() };
  if (typeof req.query.category === 'string' && req.query.category !== 'all') {
    filter.category = req.query.category;
  }

  const [items, total] = await Promise.all([
    MediaItem.find(filter).sort({ displayOrder: 1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    MediaItem.countDocuments(filter),
  ]);
  res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const getPublicNews = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter: Record<string, unknown> = { published: true, ...publicVisibilityFilter() };
  if (typeof req.query.category === 'string' && req.query.category !== 'all') {
    filter.category = req.query.category;
  }
  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    filter.title = { $regex: escapeRegex(req.query.search.trim()), $options: 'i' };
  }

  const [items, total] = await Promise.all([
    NewsArticle.find(filter).sort({ publishedAt: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    NewsArticle.countDocuments(filter),
  ]);
  res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const getPublicNewsBySlug = asyncHandler(async (req: Request, res: Response) => {
  const item = await NewsArticle.findOne({
    slug: req.params.slug,
    published: true,
    ...publicVisibilityFilter(),
  }).lean();
  if (!item) throw new AppError(404, 'Article not found.');
  res.json({ item });
});

export const getPublicSponsors = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter: Record<string, unknown> = { status: 'active' };
  const [items, total] = await Promise.all([
    Sponsor.find(filter).sort({ displayOrder: 1, createdAt: 1 }).skip(skip).limit(limit).lean(),
    Sponsor.countDocuments(filter),
  ]);
  res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const getPublicHallOfFame = asyncHandler(async (_req: Request, res: Response) => {
  const items = await HallOfFameMember.find(publicVisibilityFilter())
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
  res.json({ items });
});

export const getPublicPlayerOfTheMonth = asyncHandler(async (_req: Request, res: Response) => {
  const items = await PlayerOfTheMonth.find(publicVisibilityFilter())
    .sort({ year: -1, month: -1 })
    .limit(24)
    .lean();
  res.json({ current: items[0] ?? null, archive: items.slice(1), items });
});

export const getPublicUpcomingTournaments = asyncHandler(async (_req: Request, res: Response) => {
  const items = await UpcomingTournament.find({
    participationStatus: { $ne: 'Completed' },
    tournamentDate: { $gte: new Date(Date.now() - 86400000) },
  })
    .sort({ tournamentDate: 1 })
    .limit(20)
    .lean();
  res.json({ items });
});
