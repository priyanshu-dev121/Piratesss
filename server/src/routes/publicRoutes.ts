import { Router } from 'express';
import {
  getPublicAchievements,
  getPublicHallOfFame,
  getPublicJerseys,
  getPublicManagement,
  getPublicMedia,
  getPublicNews,
  getPublicNewsBySlug,
  getPublicPlayerBySlug,
  getPublicPlayerOfTheMonth,
  getPublicPlayers,
  getPublicRoadmap,
  getPublicSettings,
  getPublicSponsors,
  getPublicUpcomingTournaments,
} from '../controllers/publicController.js';
import { submitPublicApplication } from '../controllers/applicationController.js';
import { submitPublicMessage } from '../controllers/messageController.js';
import { applicationLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validate.js';
import { publicApplicationSchema, publicMessageSchema } from '../validators/schemas.js';

const router = Router();

// Strictly read-only public content endpoints (zero sensitive fields exposed)
router.get('/settings', getPublicSettings);
router.get('/players', getPublicPlayers);
router.get('/players/:slug', getPublicPlayerBySlug);
router.get('/management', getPublicManagement);
router.get('/achievements', getPublicAchievements);
router.get('/jerseys', getPublicJerseys);
router.get('/roadmap', getPublicRoadmap);
router.get('/media', getPublicMedia);
router.get('/news', getPublicNews);
router.get('/news/:slug', getPublicNewsBySlug);
router.get('/sponsors', getPublicSponsors);
router.get('/hall-of-fame', getPublicHallOfFame);
router.get('/player-of-the-month', getPublicPlayerOfTheMonth);
router.get('/upcoming-tournaments', getPublicUpcomingTournaments);

// Public form submissions (rate-limited, Zod-validated, honeypot-protected)
router.post(
  '/applications',
  applicationLimiter,
  validateBody(publicApplicationSchema),
  submitPublicApplication
);
router.post(
  '/messages',
  applicationLimiter,
  validateBody(publicMessageSchema),
  submitPublicMessage
);

export default router;
