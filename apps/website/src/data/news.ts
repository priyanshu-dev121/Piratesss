export type NewsCategory =
  | 'Organisation'
  | 'Player Announcement'
  | 'Tournament'
  | 'Results'
  | 'Recruitment';

export interface NewsItem {
  id: string;
  title: string;
  date: string;
  category: NewsCategory;
  readTime: string;
  image?: string;
  excerpt: string;
  content: string[];
}

/**
 * Editable editorial updates for Pirates Esports.
 * Placeholder announcements avoid fabricating real results or signings.
 */
export const newsItems: NewsItem[] = [
  {
    id: 'official-digital-launch',
    title: 'Introducing the Official Pirates Esports Digital Platform',
    date: 'DATE TBD',
    category: 'Organisation',
    readTime: '2 min read',
    excerpt:
      'Placeholder announcement introducing the new centralised hub for roster updates, competitive history, merchandise, and recruitment.',
    content: [
      'This editorial article slot is reserved for Pirates Esports official platform launch communication. Replace this text inside src/data/news.ts with your finalised statement.',
      'Designed with long-term scalability in mind, every player profile, leadership biography, tournament milestone, and merchandise release can be updated directly from centralised data files without redesigning layouts.',
      'Future dispatches will document competitive appearances, jersey releases, media productions, and partnership announcements as they are confirmed.',
    ],
  },
  {
    id: 'roster-update-slot',
    title: 'Roster Announcement Placeholder — Season TBD',
    date: 'DATE TBD',
    category: 'Player Announcement',
    readTime: '2 min read',
    excerpt:
      'Reserved space for upcoming Free Fire roster reveals, contract extensions, or substitute additions.',
    content: [
      'Use this article template to announce incoming or renewing Pirates Esports competitors.',
      'Recommended inclusions: official quote from management, player competitive summary, assigned jersey number, and links to official player photography.',
    ],
  },
  {
    id: 'tournament-schedule-slot',
    title: 'Upcoming Tournament Participation Slot',
    date: 'DATE TBD',
    category: 'Tournament',
    readTime: '2 min read',
    excerpt:
      'Reserved editorial update for confirmed tournament entries, group stage schedules, and broadcast links.',
    content: [
      'Populate this dispatch with verified competition dates, format notes, participating squad list, and official stream destinations.',
      'Post-event summaries can be published under the Results category or appended directly to the Achievements timeline.',
    ],
  },
  {
    id: 'recruitment-window-slot',
    title: 'Open Recruitment Window — Players & Operations',
    date: 'DATE TBD',
    category: 'Recruitment',
    readTime: '1 min read',
    excerpt:
      'Details for prospective players, coaches, designers, creators, and community moderators looking to join the crew.',
    content: [
      'Pirates Esports periodically evaluates committed talent across competitive Free Fire rosters, management operations, creative design, and content production.',
      'Interested applicants can explore open categories and prepare their submission in the Join The Crew section on the homepage.',
    ],
  },
  {
    id: 'tournament-results-slot',
    title: 'Matchday & Tournament Results Template',
    date: 'DATE TBD',
    category: 'Results',
    readTime: '2 min read',
    excerpt:
      'Reserved recap template for verified placements, standout team moments, and post-match commentary.',
    content: [
      'Keep results reporting crisp, transparent, and verified. Add placement data, points breakdown, and official matchday photography once tournaments conclude.',
    ],
  },
];
