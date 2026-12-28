import type { SocialLink } from './site';

export interface ManagementMember {
  id: string;
  slot: string;
  name: string;
  designation: string;
  department: 'Executive' | 'Competitive' | 'Creative';
  image?: string;
  description: string;
  socials: SocialLink[];
}

/**
 * Replace placeholder entries with official Pirates Esports leadership profiles.
 * Add imported photographs from `src/assets/images/` to the `image` field.
 */
export const managementMembers: ManagementMember[] = [
  {
    id: 'founder',
    slot: 'LEAD · 01',
    name: 'Name Pending',
    designation: 'Founder',
    department: 'Executive',
    description:
      'Placeholder biography for the Founder — outlining vision, organisation founding story, and long-term strategic direction.',
    socials: [
      { label: 'Instagram', platform: 'instagram', url: '#founder-instagram' },
      { label: 'X', platform: 'x', url: '#founder-x' },
    ],
  },
  {
    id: 'co-founder',
    slot: 'LEAD · 02',
    name: 'Name Pending',
    designation: 'Co-Founder',
    department: 'Executive',
    description:
      'Placeholder biography for the Co-Founder — detailing operational leadership, culture building, and organisational growth.',
    socials: [
      { label: 'Instagram', platform: 'instagram', url: '#cofounder-instagram' },
      { label: 'X', platform: 'x', url: '#cofounder-x' },
    ],
  },
  {
    id: 'director',
    slot: 'LEAD · 03',
    name: 'Name Pending',
    designation: 'Director',
    department: 'Executive',
    description:
      'Placeholder biography for the Director — overseeing partnerships, governance, and cross-department alignment.',
    socials: [
      { label: 'LinkedIn', platform: 'linkedin', url: '#director-linkedin' },
      { label: 'Mail', platform: 'mail', url: '#director-mail' },
    ],
  },
  {
    id: 'manager',
    slot: 'LEAD · 04',
    name: 'Name Pending',
    designation: 'Manager',
    department: 'Competitive',
    description:
      'Placeholder biography for the Organisation Manager — coordinating schedules, tournament logistics, and internal operations.',
    socials: [
      { label: 'Instagram', platform: 'instagram', url: '#manager-instagram' },
      { label: 'Discord', platform: 'discord', url: '#manager-discord' },
    ],
  },
  {
    id: 'team-manager',
    slot: 'LEAD · 05',
    name: 'Name Pending',
    designation: 'Team Manager',
    department: 'Competitive',
    description:
      'Placeholder biography for the Team Manager — supporting roster readiness, scrim coordination, and player welfare.',
    socials: [
      { label: 'Instagram', platform: 'instagram', url: '#team-manager-instagram' },
      { label: 'X', platform: 'x', url: '#team-manager-x' },
    ],
  },
  {
    id: 'head-coach',
    slot: 'LEAD · 06',
    name: 'Name Pending',
    designation: 'Head Coach',
    department: 'Competitive',
    description:
      'Placeholder biography for the Head Coach — directing Free Fire tactical systems, VOD review cadence, and match preparation.',
    socials: [
      { label: 'Instagram', platform: 'instagram', url: '#coach-instagram' },
      { label: 'YouTube', platform: 'youtube', url: '#coach-youtube' },
    ],
  },
  {
    id: 'social-media-manager',
    slot: 'LEAD · 07',
    name: 'Name Pending',
    designation: 'Social Media Manager',
    department: 'Creative',
    description:
      'Placeholder biography for the Social Media Manager — shaping brand voice, community updates, and tournament coverage.',
    socials: [
      { label: 'Instagram', platform: 'instagram', url: '#smm-instagram' },
      { label: 'X', platform: 'x', url: '#smm-x' },
    ],
  },
  {
    id: 'graphic-designer',
    slot: 'LEAD · 08',
    name: 'Name Pending',
    designation: 'Graphic Designer',
    department: 'Creative',
    description:
      'Placeholder biography for the Graphic Designer — maintaining visual identity across matchday graphics, media, and apparel concepts.',
    socials: [
      { label: 'Instagram', platform: 'instagram', url: '#designer-instagram' },
      { label: 'Website', platform: 'website', url: '#designer-portfolio' },
    ],
  },
];
