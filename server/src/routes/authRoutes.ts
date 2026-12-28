import { Router } from 'express';
import {
  forgotPassword,
  login,
  logout,
  me,
  resetPassword,
} from '../controllers/authController.js';
import {
  changePassword,
  disable2FA,
  setup2FA,
  verifyLogin2FA,
  verifySetup2FA,
} from '../controllers/twoFactorController.js';
import { requireAuth } from '../middleware/auth.js';
import { verifyCsrf } from '../middleware/csrf.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validate.js';
import {
  changePasswordSchema,
  disable2FASchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  verify2FASchema,
  verifyLogin2FASchema,
} from '../validators/schemas.js';

const router = Router();

router.post('/login', authLimiter, validateBody(loginSchema), login);
router.post('/2fa/verify-login', authLimiter, validateBody(verifyLogin2FASchema), verifyLogin2FA);
router.post('/logout', logout);
router.get('/me', requireAuth, me);
router.post('/forgot-password', authLimiter, validateBody(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', authLimiter, validateBody(resetPasswordSchema), resetPassword);

// Authenticated account security & TOTP 2FA endpoints
router.post('/2fa/setup', requireAuth, verifyCsrf, setup2FA);
router.post('/2fa/verify-setup', requireAuth, verifyCsrf, validateBody(verify2FASchema), verifySetup2FA);
router.post('/2fa/disable', requireAuth, verifyCsrf, validateBody(disable2FASchema), disable2FA);
router.post('/change-password', requireAuth, verifyCsrf, validateBody(changePasswordSchema), changePassword);

export default router;
