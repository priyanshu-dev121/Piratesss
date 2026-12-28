import { Schema, model, type Document } from 'mongoose';
import { socialLinkSchema, type ISocialLink } from './shared.js';

export interface IStatItem {
  id: string;
  label: string;
  value: string;
  note: string;
}

export interface ISectionVisibility {
  about: boolean;
  management: boolean;
  players: boolean;
  girlsRoster: boolean;
  achievements: boolean;
  hallOfFame: boolean;
  playerOfTheMonth: boolean;
  jerseys: boolean;
  roadmap: boolean;
  news: boolean;
  media: boolean;
  sponsors: boolean;
  recruitment: boolean;
  contact: boolean;
}

export interface IWebsiteSettings extends Document {
  key: string;
  organisationName: string;
  logoUrl: string;
  tagline: string;
  heroHeading: string[];
  heroDescription: string;
  aboutDescription: string;
  vision: string;
  mission: string;
  philosophyStatement: string;
  contactEmail: string;
  whatsappNumber: string;
  socialLinks: ISocialLink[];
  footerDescription: string;
  homepageStatistics: IStatItem[];
  sectionVisibility: ISectionVisibility;
  lastBackupExportAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const defaultVisibility: ISectionVisibility = {
  about: true,
  management: true,
  players: true,
  girlsRoster: false,
  achievements: true,
  hallOfFame: true,
  playerOfTheMonth: true,
  jerseys: true,
  roadmap: true,
  news: true,
  media: true,
  sponsors: true,
  recruitment: true,
  contact: true,
};

const settingsSchema = new Schema<IWebsiteSettings>(
  {
    key: { type: String, default: 'default', unique: true, index: true },
    organisationName: { type: String, default: 'Pirates Esports', trim: true },
    logoUrl: { type: String, default: '', trim: true },
    tagline: { type: String, default: "We don't follow the current. We command the waves." },
    heroHeading: {
      type: [String],
      default: ["We don't follow", 'the current.', 'We command the waves.'],
    },
    heroDescription: {
      type: String,
      default:
        'An independent esports organisation built on ambition, discipline and the pursuit of excellence.',
    },
    aboutDescription: {
      type: String,
      default:
        'Pirates Esports is an independent competitive organisation competing in Free Fire. Structured around discipline, clarity, and long-term ambition, we approach competitive gaming with the precision and restraint of a global brand.',
    },
    vision: {
      type: String,
      default:
        'To establish an enduring international esports organisation recognised equally for competitive composure, design excellence, and community integrity.',
    },
    mission: {
      type: String,
      default:
        'To discover, develop, and support committed players, coaches, and creative talent inside an environment built for sustained performance.',
    },
    philosophyStatement: {
      type: String,
      default:
        'Matches are decided long before the final zone closes. We prioritise calm communication, tactical adaptability, and repeatable fundamentals over impulsive play.',
    },
    contactEmail: { type: String, default: 'contact@piratesesports.placeholder' },
    whatsappNumber: { type: String, default: '', trim: true },
    socialLinks: {
      type: [socialLinkSchema],
      default: [
        { label: 'Instagram', platform: 'instagram', url: 'https://www.instagram.com/pirates.264?gwpx=ZDNlZDc0MzIxNw==' },
        { label: 'YouTube', platform: 'youtube', url: '#youtube-placeholder' },
        { label: 'X / Twitter', platform: 'x', url: '#x-placeholder' },
        { label: 'Discord', platform: 'discord', url: 'https://discord.gg/u8YB8aPav' },
      ],
    },
    footerDescription: {
      type: String,
      default:
        'An independent Free Fire esports organisation built on ambition, discipline and the pursuit of excellence.',
    },
    homepageStatistics: {
      type: [
        {
          id: { type: String, required: true },
          label: { type: String, required: true },
          value: { type: String, required: true },
          note: { type: String, default: '' },
        },
      ],
      default: [
        { id: 'tournaments', label: 'Tournaments Participated', value: '00', note: 'Editable' },
        { id: 'podiums', label: 'Podium Finishes', value: '00', note: 'Editable' },
        { id: 'championships', label: 'Championships', value: '00', note: 'Editable' },
        { id: 'earnings', label: 'Total Prize Earnings', value: 'TBD', note: 'Editable' },
      ],
    },
    sectionVisibility: {
      type: new Schema<ISectionVisibility>(
        {
          about: { type: Boolean, default: true },
          management: { type: Boolean, default: true },
          players: { type: Boolean, default: true },
          girlsRoster: { type: Boolean, default: false },
          achievements: { type: Boolean, default: true },
          hallOfFame: { type: Boolean, default: true },
          playerOfTheMonth: { type: Boolean, default: true },
          jerseys: { type: Boolean, default: true },
          roadmap: { type: Boolean, default: true },
          news: { type: Boolean, default: true },
          media: { type: Boolean, default: true },
          sponsors: { type: Boolean, default: true },
          recruitment: { type: Boolean, default: true },
          contact: { type: Boolean, default: true },
        },
        { _id: false }
      ),
      default: () => ({ ...defaultVisibility }),
    },
    lastBackupExportAt: { type: Date, default: null },
  },
  { timestamps: true, collection: 'WebsiteSettings' }
);

export const WebsiteSettings = model<IWebsiteSettings>('WebsiteSettings', settingsSchema);
