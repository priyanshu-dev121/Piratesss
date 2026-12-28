import { Router } from 'express';
import type { AnyZodObject } from 'zod';
import { requireAuth, requirePermission, requireRole } from '../middleware/auth.js';
import { verifyCsrf } from '../middleware/csrf.js';
import { validateBody } from '../middleware/validate.js';
import { imageUpload, videoUpload } from '../middleware/upload.js';
import { uploadLimiter } from '../middleware/rateLimit.js';
import { createAdminCrudController } from '../controllers/crudFactory.js';
import { getActivityLogs, getDbStatus, getOverview } from '../controllers/overviewController.js';
import {
  deleteApplication,
  listApplications,
  updateApplication,
} from '../controllers/applicationController.js';
import {
  deleteMessage,
  listMessages,
  updateMessage,
} from '../controllers/messageController.js';
import { getAdminSettings, updateAdminSettings } from '../controllers/settingsController.js';
import {
  createAdminUser,
  listAdminUsers,
  updateAdminUser,
} from '../controllers/adminUserController.js';
import {
  deleteImage,
  replaceImage,
  uploadMultipleImages,
  uploadSingleImage,
  uploadSingleVideo,
} from '../controllers/uploadController.js';
import { Player } from '../models/Player.js';
import { ManagementMember } from '../models/ManagementMember.js';
import { Achievement } from '../models/Achievement.js';
import { Jersey } from '../models/Jersey.js';
import { RoadmapMilestone } from '../models/RoadmapMilestone.js';
import { MediaItem } from '../models/MediaItem.js';
import { NewsArticle } from '../models/NewsArticle.js';
import { Sponsor } from '../models/Sponsor.js';
import {
  exportAssetInventory,
  exportDatabaseBackup,
  getBackupStatus,
} from '../controllers/backupController.js';
import { HallOfFameMember } from '../models/HallOfFame.js';
import { PlayerOfTheMonth } from '../models/PlayerOfTheMonth.js';
import { UpcomingTournament } from '../models/UpcomingTournament.js';
import {
  getMyProfile,
  updateMyProfile,
} from '../controllers/myProfileController.js';
import {
  achievementSchema,
  createAdminUserSchema,
  hallOfFameSchema,
  jerseySchema,
  managementSchema,
  mediaSchema,
  newsSchema,
  playerOfTheMonthSchema,
  playerSchema,
  playerSelfUpdateSchema,
  roadmapSchema,
  settingsSchema,
  sponsorSchema,
  upcomingTournamentSchema,
  updateAdminUserSchema,
  updateApplicationSchema,
  updateMessageSchema,
} from '../validators/schemas.js';

const router = Router();

// Every administrative endpoint requires valid HTTP-only session + CSRF double-submit token on mutations
router.use(requireAuth, verifyCsrf);

// Scoped self-service profile for logged-in PLAYER accounts
router.get('/my-profile', requirePermission('self:profile'), getMyProfile);
router.put(
  '/my-profile',
  requirePermission('self:profile'),
  validateBody(playerSelfUpdateSchema),
  updateMyProfile
);

// Overview, DB Health Status & Logs
router.get('/overview', requirePermission('overview:read'), getOverview);
router.get('/db-status', requirePermission('overview:read'), getDbStatus);
router.get('/logs', requirePermission('logs:read'), getActivityLogs);

// Secure Cloudinary image upload endpoints
router.post(
  '/uploads/image',
  uploadLimiter,
  requirePermission('uploads:write'),
  imageUpload.single('image'),
  uploadSingleImage
);
router.post(
  '/uploads/video',
  uploadLimiter,
  requirePermission('uploads:write'),
  videoUpload.single('video'),
  uploadSingleVideo
);
router.post(
  '/uploads/multiple',
  uploadLimiter,
  requirePermission('uploads:write'),
  imageUpload.array('images', 10),
  uploadMultipleImages
);
router.post(
  '/uploads/replace',
  uploadLimiter,
  requirePermission('uploads:write'),
  imageUpload.single('image'),
  replaceImage
);
router.delete(
  '/uploads/*',
  requirePermission('uploads:write'),
  deleteImage
);
router.delete(
  '/uploads/:publicId',
  requirePermission('uploads:write'),
  deleteImage
);

// Helper to mount standard CRUD routes with RBAC
function mountCrud(
  path: string,
  controller: ReturnType<typeof createAdminCrudController>,
  schema: AnyZodObject
) {
  router.get(`/${path}`, requirePermission('content:read'), controller.list);
  router.get(`/${path}/:id`, requirePermission('content:read'), controller.getOne);
  router.post(`/${path}`, requirePermission('content:write'), validateBody(schema), controller.create);
  router.put(
    `/${path}/:id`,
    requirePermission('content:write'),
    validateBody(schema.partial()),
    controller.update
  );
  router.delete(`/${path}/:id`, requirePermission('content:delete'), controller.remove);
}

mountCrud(
  'players',
  createAdminCrudController(Player, {
    resourceType: 'Player',
    labelField: 'ign',
    slugFrom: 'ign',
  }),
  playerSchema
);

mountCrud(
  'management',
  createAdminCrudController(ManagementMember, {
    resourceType: 'Management',
    labelField: 'name',
  }),
  managementSchema
);

mountCrud(
  'achievements',
  createAdminCrudController(Achievement, {
    resourceType: 'Achievement',
    labelField: 'tournamentName',
  }),
  achievementSchema
);

mountCrud(
  'jerseys',
  createAdminCrudController(Jersey, {
    resourceType: 'Jersey',
    labelField: 'productName',
    slugFrom: 'productName',
  }),
  jerseySchema
);

mountCrud(
  'roadmap',
  createAdminCrudController(RoadmapMilestone, {
    resourceType: 'Roadmap',
    labelField: 'title',
  }),
  roadmapSchema
);

mountCrud(
  'media',
  createAdminCrudController(MediaItem, {
    resourceType: 'Media',
    labelField: 'title',
  }),
  mediaSchema
);

mountCrud(
  'news',
  createAdminCrudController(NewsArticle, {
    resourceType: 'News',
    labelField: 'title',
    slugFrom: 'title',
    defaultSort: { publishedAt: -1, createdAt: -1 },
  }),
  newsSchema
);

mountCrud(
  'sponsors',
  createAdminCrudController(Sponsor, {
    resourceType: 'Sponsor',
    labelField: 'name',
  }),
  sponsorSchema
);

mountCrud(
  'hall-of-fame',
  createAdminCrudController(HallOfFameMember, {
    resourceType: 'HallOfFame',
    labelField: 'ign',
    slugFrom: 'ign',
  }),
  hallOfFameSchema
);

mountCrud(
  'player-of-the-month',
  createAdminCrudController(PlayerOfTheMonth, {
    resourceType: 'PlayerOfTheMonth',
    labelField: 'ign',
    defaultSort: { year: -1, month: -1 },
  }),
  playerOfTheMonthSchema
);

mountCrud(
  'upcoming-tournaments',
  createAdminCrudController(UpcomingTournament, {
    resourceType: 'UpcomingTournament',
    labelField: 'tournamentName',
    defaultSort: { tournamentDate: 1 },
  }),
  upcomingTournamentSchema
);

// Backup & Asset Inventory (SUPER_ADMIN only)
router.get('/backups/status', requireRole('SUPER_ADMIN'), getBackupStatus);
router.get('/backups/export', requireRole('SUPER_ADMIN'), exportDatabaseBackup);
router.get('/backups/assets', requireRole('SUPER_ADMIN'), exportAssetInventory);

// Recruitment Applications
router.get('/applications', requirePermission('applications:read'), listApplications);
router.put(
  '/applications/:id',
  requirePermission('applications:write'),
  validateBody(updateApplicationSchema),
  updateApplication
);
router.delete('/applications/:id', requirePermission('applications:delete'), deleteApplication);

// Contact Messages
router.get('/messages', requirePermission('messages:read'), listMessages);
router.put(
  '/messages/:id',
  requirePermission('messages:write'),
  validateBody(updateMessageSchema),
  updateMessage
);
router.delete('/messages/:id', requirePermission('messages:write'), deleteMessage);

// Website Settings
router.get('/settings', requirePermission('content:read'), getAdminSettings);
router.put(
  '/settings',
  requirePermission('settings:write'),
  validateBody(settingsSchema),
  updateAdminSettings
);

// Admin User Management — strictly SUPER_ADMIN only
router.get('/users', requireRole('SUPER_ADMIN'), listAdminUsers);
router.post(
  '/users',
  requireRole('SUPER_ADMIN'),
  validateBody(createAdminUserSchema),
  createAdminUser
);
router.put(
  '/users/:id',
  requireRole('SUPER_ADMIN'),
  validateBody(updateAdminUserSchema),
  updateAdminUser
);

export default router;
