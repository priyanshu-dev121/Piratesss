import { z } from 'zod';
import { ADMIN_ROLES } from '../utils/permissions.js';
import { NEWS_CATEGORIES } from '../models/NewsArticle.js';
import { ENQUIRY_CATEGORIES } from '../models/Message.js';

const publishShape = {
  publishStatus: z.enum(['draft', 'published', 'archived']).optional().default('published'),
  scheduledPublishAt: z.string().datetime().nullable().optional(),
};

export const socialLinkSchema = z.object({
  label: z.string().trim().min(1).max(60),
  platform: z.enum(['instagram', 'youtube', 'x', 'discord', 'linkedin', 'mail', 'website']),
  url: z.string().trim().min(1).max(500),
});

export const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(20),
  password: z.string().min(10, 'Password must be at least 10 characters').max(128),
});

/**
 * Accepts either `{ secure_url, public_id }` or a plain URL string (backward compatibility).
 */
export const imageAssetInputSchema = z
  .union([
    z.object({
      secure_url: z.string().trim().max(1000).default(''),
      public_id: z.string().trim().max(300).default(''),
    }),
    z.string().trim().max(1000),
  ])
  .optional()
  .default({ secure_url: '', public_id: '' })
  .transform((val) =>
    typeof val === 'string' ? { secure_url: val, public_id: '' } : val
  );

export const imageAssetArraySchema = z
  .array(
    z.union([
      z.object({
        secure_url: z.string().trim().max(1000).default(''),
        public_id: z.string().trim().max(300).default(''),
      }),
      z.string().trim().max(1000),
    ])
  )
  .optional()
  .default([])
  .transform((items) =>
    items
      .map((val) => (typeof val === 'string' ? { secure_url: val, public_id: '' } : val))
      .filter((img) => Boolean(img.secure_url))
  );

const gameplayVideosSchema = z
  .array(z.string().trim().max(500))
  .optional()
  .default([])
  .transform((items) => items.filter(Boolean))
  .refine((items) => items.length <= 3, 'Maximum 3 gameplay videos allowed per player.');

export const playerSchema = z.object({
  slug: z.string().trim().max(100).optional(),
  ign: z.string().trim().min(1).max(60),
  realName: z.string().trim().min(1).max(100),
  division: z.enum(['boys', 'girls']).optional().default('boys'),
  profileImage: imageAssetInputSchema,
  galleryImages: imageAssetArraySchema,
  gameplayVideos: gameplayVideosSchema,
  role: z.enum(['IGL', 'Rusher', 'Support', 'Sniper', 'Substitute']),
  jerseyNumber: z.string().trim().max(10).optional().default('—'),
  tenure: z.string().trim().max(120).optional().default(''),
  biography: z.string().trim().max(2000).optional().default(''),
  profileNotes: z
    .array(z.string().trim().max(200))
    .optional()
    .default([])
    .transform((items) => items.filter(Boolean)),
  socialLinks: z.array(socialLinkSchema).optional().default([]),
  rosterType: z.enum(['active', 'substitute', 'former']).default('active'),
  status: z.enum(['active', 'inactive']).default('active'),
  displayOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
  ...publishShape,
});

export const playerSelfUpdateSchema = z.object({
  ign: z.string().trim().min(1).max(60),
  realName: z.string().trim().min(1).max(100),
  role: z.enum(['IGL', 'Rusher', 'Support', 'Sniper', 'Substitute']),
  jerseyNumber: z.string().trim().max(10).optional().default('—'),
  tenure: z.string().trim().max(120).optional().default(''),
  biography: z.string().trim().max(2000).optional().default(''),
  profileImage: imageAssetInputSchema,
  galleryImages: imageAssetArraySchema,
  gameplayVideos: gameplayVideosSchema,
  profileNotes: z
    .array(z.string().trim().max(200))
    .optional()
    .default([])
    .transform((items) => items.filter(Boolean)),
  socialLinks: z.array(socialLinkSchema).optional().default([]),
});

export const managementSchema = z.object({
  name: z.string().trim().min(1).max(100),
  designation: z.string().trim().min(1).max(100),
  profileImage: imageAssetInputSchema,
  biography: z.string().trim().max(1500).optional().default(''),
  socialLinks: z.array(socialLinkSchema).optional().default([]),
  status: z.enum(['active', 'inactive']).default('active'),
  displayOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
  ...publishShape,
});

export const achievementSchema = z.object({
  tournamentName: z.string().trim().min(1).max(150),
  tournamentLogo: imageAssetInputSchema,
  position: z.string().trim().min(1).max(80),
  prizeMoney: z.string().trim().max(80).optional().default('TBD'),
  tournamentDate: z.string().trim().max(60).optional().default('YEAR TBD'),
  description: z.string().trim().max(2000).optional().default(''),
  eventImages: imageAssetArraySchema,
  featured: z.boolean().optional().default(false),
  status: z.enum(['published', 'draft']).default('published'),
  displayOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
  ...publishShape,
});

export const jerseySchema = z.object({
  productName: z.string().trim().min(1).max(120),
  slug: z.string().trim().max(140).optional(),
  description: z.string().trim().max(2000).optional().default(''),
  price: z.string().trim().max(40).optional().default('Price TBD'),
  frontImage: imageAssetInputSchema,
  backImage: imageAssetInputSchema,
  additionalImages: imageAssetArraySchema,
  availableSizes: z.array(z.string().trim().max(10)).optional().default(['S', 'M', 'L', 'XL', 'XXL']),
  inventory: z.coerce.number().int().min(0).max(999999).optional().default(0),
  category: z.string().trim().max(60).optional().default('home'),
  featured: z.boolean().optional().default(false),
  availability: z
    .enum(['Coming Soon', 'In Stock', 'Pre-Order', 'Out of Stock', 'Archive'])
    .optional()
    .default('Coming Soon'),
  displayOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
  ...publishShape,
});

export const roadmapSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(1500).optional().default(''),
  date: z.string().trim().max(60).optional().default('Planned'),
  status: z.enum(['completed', 'in-progress', 'upcoming']).default('upcoming'),
  displayOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
  ...publishShape,
});

export const mediaSchema = z.object({
  title: z.string().trim().min(1).max(150),
  description: z.string().trim().max(1200).optional().default(''),
  mediaType: z.enum(['image', 'video', 'link']).default('image'),
  mediaUrl: z.string().trim().max(1000).optional().default(''),
  thumbnail: imageAssetInputSchema,
  category: z
    .enum(['highlights', 'youtube', 'instagram', 'team', 'bts', 'announcements', 'promo'])
    .default('highlights'),
  published: z.boolean().optional().default(true),
  displayOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
  ...publishShape,
});

export const newsSchema = z.object({
  title: z.string().trim().min(1).max(180),
  slug: z.string().trim().max(180).optional(),
  description: z.string().trim().max(500).optional().default(''),
  content: z.array(z.string().trim().max(4000)).optional().default([]),
  coverImage: imageAssetInputSchema,
  category: z.enum(NEWS_CATEGORIES).default('Organisation News'),
  published: z.boolean().optional().default(true),
  publishedAt: z.string().datetime().nullable().optional(),
  ...publishShape,
});

export const hallOfFameSchema = z.object({
  slug: z.string().trim().max(100).optional(),
  ign: z.string().trim().min(1).max(60),
  realName: z.string().trim().max(100).optional().default(''),
  role: z.string().trim().min(1).max(80),
  activeYears: z.string().trim().max(40).optional().default(''),
  biography: z.string().trim().max(2500).optional().default(''),
  notableAchievements: z.array(z.string().trim().max(240)).optional().default([]),
  profileImage: imageAssetInputSchema,
  displayOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
  ...publishShape,
});

export const playerOfTheMonthSchema = z.object({
  ign: z.string().trim().min(1).max(60),
  role: z.string().trim().min(1).max(60),
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2020).max(2100),
  recognitionImage: imageAssetInputSchema,
  achievementDescription: z.string().trim().max(1200).optional().default(''),
  recognitionReason: z.string().trim().max(1200).optional().default(''),
  ...publishShape,
});

export const upcomingTournamentSchema = z.object({
  tournamentName: z.string().trim().min(1).max(150),
  tournamentDate: z.string().min(1),
  participationStatus: z
    .enum(['Confirmed', 'Qualified', 'Invited', 'Tentative', 'Completed'])
    .optional()
    .default('Confirmed'),
  tier: z.string().trim().max(80).optional().default('Official Circuit'),
  notes: z.string().trim().max(1000).optional().default(''),
  countdownEnabled: z.boolean().optional().default(true),
});

export const sponsorSchema = z.object({
  name: z.string().trim().min(1).max(120),
  logo: imageAssetInputSchema,
  website: z.string().trim().max(500).optional().default(''),
  description: z.string().trim().max(1000).optional().default(''),
  status: z.enum(['active', 'inactive']).default('active'),
  displayOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
});

export const publicApplicationSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  ign: z.string().trim().min(1).max(80),
  age: z.coerce.number().int().min(13).max(65),
  gameId: z.string().trim().max(60).optional().default(''),
  preferredRole: z.string().trim().min(1).max(60),
  experience: z.string().trim().min(15).max(3000),
  socialMedia: z.string().trim().min(2).max(300),
  gameplayLink: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default('')
    .refine(
      (v) => v === '' || v.startsWith('http://') || v.startsWith('https://'),
      'Must be a valid http(s) URL'
    ),
  additionalInformation: z.string().trim().max(1500).optional().default(''),
  /** Honeypot spam field — must remain empty */
  website: z.string().max(0).optional().default(''),
});

export const updateApplicationSchema = z.object({
  applicationStatus: z
    .enum(['pending', 'under-review', 'shortlisted', 'approved', 'rejected', 'archived'])
    .optional(),
  internalNotes: z.string().trim().max(3000).optional(),
});

export const publicMessageSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().toLowerCase().max(160),
  subject: z.string().trim().min(2).max(180),
  message: z.string().trim().min(10).max(4000),
  type: z
    .enum([...ENQUIRY_CATEGORIES, 'general', 'partnership', 'press'])
    .optional()
    .default('General Enquiry'),
  website: z.string().max(0).optional().default(''),
});

export const updateMessageSchema = z.object({
  status: z.enum(['unread', 'read', 'resolved', 'archived']).optional(),
  internalNotes: z.string().trim().max(2000).optional(),
});

export const settingsSchema = z.object({
  organisationName: z.string().trim().min(1).max(100).optional(),
  logoUrl: z.string().trim().max(1000).optional(),
  tagline: z.string().trim().max(300).optional(),
  heroHeading: z.array(z.string().trim().max(100)).optional(),
  heroDescription: z.string().trim().max(500).optional(),
  aboutDescription: z.string().trim().max(1500).optional(),
  vision: z.string().trim().max(1000).optional(),
  mission: z.string().trim().max(1000).optional(),
  philosophyStatement: z.string().trim().max(1000).optional(),
  contactEmail: z.string().trim().max(160).optional(),
  whatsappNumber: z.string().trim().max(30).optional(),
  socialLinks: z.array(socialLinkSchema).optional(),
  footerDescription: z.string().trim().max(500).optional(),
  homepageStatistics: z
    .array(
      z.object({
        id: z.string().trim().max(40),
        label: z.string().trim().max(80),
        value: z.string().trim().max(40),
        note: z.string().trim().max(80).optional().default(''),
      })
    )
    .optional(),
  sectionVisibility: z
    .object({
      about: z.boolean().optional(),
      management: z.boolean().optional(),
      players: z.boolean().optional(),
      girlsRoster: z.boolean().optional(),
      achievements: z.boolean().optional(),
      hallOfFame: z.boolean().optional(),
      playerOfTheMonth: z.boolean().optional(),
      jerseys: z.boolean().optional(),
      roadmap: z.boolean().optional(),
      news: z.boolean().optional(),
      media: z.boolean().optional(),
      sponsors: z.boolean().optional(),
      recruitment: z.boolean().optional(),
      contact: z.boolean().optional(),
    })
    .optional(),
});

export const verify2FASchema = z.object({
  code: z.string().trim().min(6).max(20),
});

export const verifyLogin2FASchema = z.object({
  challengeToken: z.string().min(20),
  code: z.string().trim().min(6).max(20),
});

export const disable2FASchema = z.object({
  password: z.string().min(1),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(10, 'New password must be at least 10 characters').max(128),
});

export const createAdminUserSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(10, 'Password must be at least 10 characters').max(128),
  role: z.enum(ADMIN_ROLES),
  playerId: z.string().trim().nullable().optional(),
});

export const updateAdminUserSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  role: z.enum(ADMIN_ROLES).optional(),
  playerId: z.string().trim().nullable().optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(10).max(128).optional(),
});
