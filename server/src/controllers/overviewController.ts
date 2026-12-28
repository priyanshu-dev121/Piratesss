import type { Request, Response } from 'express';
import { getDatabaseStatus } from '../config/db.js';
import { Player } from '../models/Player.js';
import { ManagementMember } from '../models/ManagementMember.js';
import { Achievement } from '../models/Achievement.js';
import { Jersey } from '../models/Jersey.js';
import { NewsArticle } from '../models/NewsArticle.js';
import { Application } from '../models/Application.js';
import { Message } from '../models/Message.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { UpcomingTournament } from '../models/UpcomingTournament.js';
import { asyncHandler } from '../utils/errors.js';

export const getDbStatus = asyncHandler(async (_req: Request, res: Response) => {
  res.json({ status: getDatabaseStatus() });
});

export const getOverview = asyncHandler(async (_req: Request, res: Response) => {
  const [
    totalPlayers,
    activePlayersList,
    managementCount,
    commandStaffList,
    totalAchievementsCount,
    achievementsList,
    publishedNewsCount,
    merchTotal,
    merchAvailable,
    merchOutOfStock,
    applicationsTotal,
    applicationsPending,
    applicationsUnderReview,
    applicationsShortlisted,
    applicationsApproved,
    applicationsRejected,
    recentApplications,
    unreadMessages,
    draftPlayers,
    draftAchievements,
    draftNews,
    upcomingTournament,
    recentLogs,
  ] = await Promise.all([
    Player.countDocuments(),
    Player.find({ rosterType: 'active', status: 'active' })
      .sort({ displayOrder: 1 })
      .limit(8)
      .select('ign role profileImage jerseyNumber')
      .lean(),
    ManagementMember.countDocuments({ status: 'active' }),
    ManagementMember.find({
      status: 'active',
      designation: { $in: ['Director', 'Head Coach', 'Coach', 'Manager', 'Team Manager'] },
    })
      .sort({ displayOrder: 1 })
      .select('name designation profileImage')
      .lean(),
    Achievement.countDocuments(),
    Achievement.find().sort({ createdAt: -1 }).limit(5).lean(),
    NewsArticle.countDocuments({ publishStatus: 'published' }),
    Jersey.countDocuments(),
    Jersey.countDocuments({ availability: { $in: ['In Stock', 'Pre-Order'] } }),
    Jersey.countDocuments({ availability: 'Out of Stock' }),
    Application.countDocuments(),
    Application.countDocuments({ applicationStatus: 'pending' }),
    Application.countDocuments({ applicationStatus: 'under-review' }),
    Application.countDocuments({ applicationStatus: 'shortlisted' }),
    Application.countDocuments({ applicationStatus: 'approved' }),
    Application.countDocuments({ applicationStatus: 'rejected' }),
    Application.find().sort({ createdAt: -1 }).limit(5).select('ign fullName preferredRole applicationStatus createdAt').lean(),
    Message.countDocuments({ status: 'unread' }),
    Player.countDocuments({ publishStatus: 'draft' }),
    Achievement.countDocuments({ publishStatus: 'draft' }),
    NewsArticle.countDocuments({ publishStatus: 'draft' }),
    UpcomingTournament.findOne({ tournamentDate: { $gte: new Date(Date.now() - 86400000) } })
      .sort({ tournamentDate: 1 })
      .lean(),
    ActivityLog.find()
      .sort({ timestamp: -1 })
      .limit(10)
      .populate('adminId', 'name email role')
      .lean(),
  ]);

  res.json({
    database: getDatabaseStatus(),
    stats: {
      totalPlayers,
      activePlayers: activePlayersList.length,
      managementMembers: managementCount,
      totalAchievements: totalAchievementsCount,
      publishedNews: publishedNewsCount,
      merchandiseProducts: merchTotal,
      availableMerch: merchAvailable,
      outOfStockMerch: merchOutOfStock,
      recruitmentApplications: applicationsTotal,
      pendingApplications: applicationsPending,
      shortlistedApplications: applicationsShortlisted,
      unreadMessages,
    },
    activeRoster: activePlayersList,
    commandStaff: commandStaffList,
    latestResult: achievementsList[0] ?? null,
    recentAchievements: achievementsList.slice(0, 4),
    upcomingTournament: upcomingTournament ?? null,
    recentApplications,
    approvals: {
      draftPlayers,
      draftAchievements,
      draftNews,
      totalDrafts: draftPlayers + draftAchievements + draftNews,
    },
    applicationBreakdown: [
      { name: 'Pending', value: applicationsPending },
      { name: 'Review', value: applicationsUnderReview },
      { name: 'Shortlisted', value: applicationsShortlisted },
      { name: 'Approved', value: applicationsApproved },
      { name: 'Rejected', value: applicationsRejected },
    ],
    recentActivity: recentLogs,
  });
});

export const getActivityLogs = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));
  const resourceType = typeof req.query.resourceType === 'string' ? req.query.resourceType.trim() : '';
  const action = typeof req.query.action === 'string' ? req.query.action.trim() : '';
  const adminId = typeof req.query.adminId === 'string' ? req.query.adminId.trim() : '';
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const from = typeof req.query.from === 'string' ? req.query.from : '';
  const to = typeof req.query.to === 'string' ? req.query.to : '';

  const filter: Record<string, unknown> = {};
  if (resourceType && resourceType !== 'all') filter.resourceType = resourceType;
  if (action && action !== 'all') filter.action = action;
  if (adminId && adminId !== 'all') filter.adminId = adminId;
  if (search) {
    filter.summary = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  }
  if (from || to) {
    const range: Record<string, Date> = {};
    if (from) range.$gte = new Date(from);
    if (to) range.$lte = new Date(`${to}T23:59:59.999Z`);
    filter.timestamp = range;
  }

  const [items, total] = await Promise.all([
    ActivityLog.find(filter)
      .sort({ timestamp: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('adminId', 'name email role')
      .lean(),
    ActivityLog.countDocuments(filter),
  ]);

  res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
});
