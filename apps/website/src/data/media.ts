export type MediaCategory =
  | 'highlights'
  | 'youtube'
  | 'instagram'
  | 'team'
  | 'bts'
  | 'announcements';

export interface MediaItem {
  id: string;
  title: string;
  category: MediaCategory;
  categoryLabel: string;
  format: string;
  date: string;
  aspect: 'wide' | 'portrait' | 'square';
  image?: string;
  externalUrl?: string;
  caption: string;
}

export const mediaCategories: { id: 'all' | MediaCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'highlights', label: 'Highlights' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'team', label: 'Team Photos' },
  { id: 'bts', label: 'Behind The Scenes' },
  { id: 'announcements', label: 'Announcements' },
];

export const mediaItems: MediaItem[] = [
  {
    id: 'media-01',
    title: 'Tournament Highlight Reel Slot',
    category: 'highlights',
    categoryLabel: 'Tournament Highlights',
    format: '16:9 VIDEO',
    date: 'DATE TBD',
    aspect: 'wide',
    caption: 'Reserved slot for official matchday highlight reels and tournament recap edits.',
  },
  {
    id: 'media-02',
    title: 'Team Editorial Portrait Slot',
    category: 'team',
    categoryLabel: 'Team Photographs',
    format: '4:5 PHOTO',
    date: 'DATE TBD',
    aspect: 'portrait',
    caption: 'Reserved slot for studio photography featuring the active Pirates Esports roster.',
  },
  {
    id: 'media-03',
    title: 'YouTube Feature Slot',
    category: 'youtube',
    categoryLabel: 'YouTube',
    format: '16:9 CHANNEL',
    date: 'DATE TBD',
    aspect: 'square',
    caption: 'Embed or link official YouTube documentaries, vlogs, and voice-comms videos here.',
  },
  {
    id: 'media-04',
    title: 'Instagram Visual Frame Slot',
    category: 'instagram',
    categoryLabel: 'Instagram',
    format: '1:1 FEED',
    date: 'DATE TBD',
    aspect: 'square',
    caption: 'Reserved slot for curated social campaign artwork and matchday graphics.',
  },
  {
    id: 'media-05',
    title: 'Behind The Scenes Session',
    category: 'bts',
    categoryLabel: 'Behind The Scenes',
    format: '16:9 STILL',
    date: 'DATE TBD',
    aspect: 'wide',
    caption: 'Document preparation days, bootcamp setups, and media shoot moments.',
  },
  {
    id: 'media-06',
    title: 'Official Announcement Artwork',
    category: 'announcements',
    categoryLabel: 'Announcements',
    format: '4:5 KEY ART',
    date: 'DATE TBD',
    aspect: 'portrait',
    caption: 'Reserved slot for roster reveals, jersey launches, and organisational milestones.',
  },
];
