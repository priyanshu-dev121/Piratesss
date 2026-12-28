import type { SocialLink } from './site';

export type RosterStatus = 'active' | 'substitute' | 'former';
export type PlayerDivision = 'boys' | 'girls';

export interface Player {
  id: string;
  slot: string;
  ign: string;
  realName: string;
  division?: PlayerDivision;
  role: string;
  jerseyNumber: string;
  status: RosterStatus;
  tenure: string;
  image?: string;
  galleryImages?: string[];
  gameplayVideos?: string[];
  bio: string;
  notes: string[];
  socials: SocialLink[];
}

/**
 * Centralised roster data for Pirates Esports (Free Fire).
 * Replace placeholder records with official player information and portraits.
 */
export const players: Player[] = [
  {
    id: 'active-slot-01',
    slot: 'ROSTER · 01',
    ign: 'PLAYER_01',
    realName: 'Real Name Pending',
    role: 'In-Game Leader',
    jerseyNumber: '01',
    status: 'active',
    tenure: 'Active Roster · Season TBD',
    bio: 'Placeholder profile for Active Player 01. Insert official competitive background, preferred play style, and key career highlights when available.',
    notes: [
      'Free Fire role slot: In-Game Leader (editable)',
      'Official portrait aspect ratio recommended: 4:5',
      'Update social links inside src/data/players.ts',
    ],
    socials: [
      { label: 'Instagram', platform: 'instagram', url: '#player-01-instagram' },
      { label: 'YouTube', platform: 'youtube', url: '#player-01-youtube' },
    ],
  },
  {
    id: 'active-slot-02',
    slot: 'ROSTER · 02',
    ign: 'PLAYER_02',
    realName: 'Real Name Pending',
    role: 'Rusher',
    jerseyNumber: '02',
    status: 'active',
    tenure: 'Active Roster · Season TBD',
    bio: 'Placeholder profile for Active Player 02. Insert official competitive background, preferred play style, and key career highlights when available.',
    notes: [
      'Free Fire role slot: Rusher (editable)',
      'Official portrait aspect ratio recommended: 4:5',
      'Update social links inside src/data/players.ts',
    ],
    socials: [
      { label: 'Instagram', platform: 'instagram', url: '#player-02-instagram' },
      { label: 'YouTube', platform: 'youtube', url: '#player-02-youtube' },
    ],
  },
  {
    id: 'active-slot-03',
    slot: 'ROSTER · 03',
    ign: 'PLAYER_03',
    realName: 'Real Name Pending',
    role: 'Assaulter',
    jerseyNumber: '03',
    status: 'active',
    tenure: 'Active Roster · Season TBD',
    bio: 'Placeholder profile for Active Player 03. Insert official competitive background, preferred play style, and key career highlights when available.',
    notes: [
      'Free Fire role slot: Assaulter (editable)',
      'Official portrait aspect ratio recommended: 4:5',
      'Update social links inside src/data/players.ts',
    ],
    socials: [
      { label: 'Instagram', platform: 'instagram', url: '#player-03-instagram' },
      { label: 'YouTube', platform: 'youtube', url: '#player-03-youtube' },
    ],
  },
  {
    id: 'active-slot-04',
    slot: 'ROSTER · 04',
    ign: 'PLAYER_04',
    realName: 'Real Name Pending',
    role: 'Support / Sniper',
    jerseyNumber: '04',
    status: 'active',
    tenure: 'Active Roster · Season TBD',
    bio: 'Placeholder profile for Active Player 04. Insert official competitive background, preferred play style, and key career highlights when available.',
    notes: [
      'Free Fire role slot: Support / Sniper (editable)',
      'Official portrait aspect ratio recommended: 4:5',
      'Update social links inside src/data/players.ts',
    ],
    socials: [
      { label: 'Instagram', platform: 'instagram', url: '#player-04-instagram' },
      { label: 'YouTube', platform: 'youtube', url: '#player-04-youtube' },
    ],
  },
  {
    id: 'substitute-slot-01',
    slot: 'SUB · 05',
    ign: 'SUB_01',
    realName: 'Real Name Pending',
    role: 'Flex / Substitute',
    jerseyNumber: '05',
    status: 'substitute',
    tenure: 'Substitute Roster · Season TBD',
    bio: 'Placeholder profile for Substitute Player 01. Insert official competitive background and flexible role details when announced.',
    notes: [
      'Substitute slot — editable via src/data/players.ts',
      'Official portrait aspect ratio recommended: 4:5',
    ],
    socials: [
      { label: 'Instagram', platform: 'instagram', url: '#sub-01-instagram' },
    ],
  },
  {
    id: 'substitute-slot-02',
    slot: 'SUB · 06',
    ign: 'SUB_02',
    realName: 'Real Name Pending',
    role: 'Substitute',
    jerseyNumber: '06',
    status: 'substitute',
    tenure: 'Substitute Roster · Season TBD',
    bio: 'Placeholder profile for Substitute Player 02. Insert official competitive background and flexible role details when announced.',
    notes: [
      'Substitute slot — editable via src/data/players.ts',
      'Official portrait aspect ratio recommended: 4:5',
    ],
    socials: [
      { label: 'Instagram', platform: 'instagram', url: '#sub-02-instagram' },
    ],
  },
  {
    id: 'former-slot-01',
    slot: 'ALUMNI · 01',
    ign: 'ALUMNI_01',
    realName: 'Real Name Pending',
    role: 'Former Player',
    jerseyNumber: '—',
    status: 'former',
    tenure: 'Tenure Dates Pending',
    bio: 'Placeholder archive entry recognising a former member of Pirates Esports. Update tenure dates, role, and contributions here.',
    notes: ['Alumni archive slot — editable via src/data/players.ts'],
    socials: [
      { label: 'Instagram', platform: 'instagram', url: '#alumni-01-instagram' },
    ],
  },
  {
    id: 'former-slot-02',
    slot: 'ALUMNI · 02',
    ign: 'ALUMNI_02',
    realName: 'Real Name Pending',
    role: 'Former Player',
    jerseyNumber: '—',
    status: 'former',
    tenure: 'Tenure Dates Pending',
    bio: 'Placeholder archive entry recognising a former member of Pirates Esports. Update tenure dates, role, and contributions here.',
    notes: ['Alumni archive slot — editable via src/data/players.ts'],
    socials: [
      { label: 'Instagram', platform: 'instagram', url: '#alumni-02-instagram' },
    ],
  },
];
