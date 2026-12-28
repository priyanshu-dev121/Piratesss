export interface SocialLink {
  label: string;
  platform: 'instagram' | 'youtube' | 'x' | 'discord' | 'linkedin' | 'mail' | 'website';
  url: string;
}

export const siteConfig = {
  name: 'Pirates Esports',
  shortName: 'PIRATES',
  gameTitle: 'Free Fire',
  tagline: "We don't follow the current. We command the waves.",
  description:
    'An independent Free Fire esports organisation built on ambition, discipline and the pursuit of excellence.',
  yearFoundedPlaceholder: 'EST. YEAR TBD',
  regionPlaceholder: 'REGION / HQ PLACEHOLDER',
  contactEmail: 'contact@piratesesports.placeholder',
  partnershipsEmail: 'partnerships@piratesesports.placeholder',
  /** Replace with official WhatsApp number (international format, digits only, e.g. 91XXXXXXXXXX) */
  whatsappNumber: '',
  /** Replace with your real form backend endpoint (e.g. Formspree, custom API) when ready */
  recruitmentEndpoint: '',
  socials: [
    { label: 'Instagram', platform: 'instagram', url: 'https://www.instagram.com/pirates.264?gwpx=ZDNlZDc0MzIxNw==' },
    { label: 'YouTube', platform: 'youtube', url: '#youtube-placeholder' },
    { label: 'X / Twitter', platform: 'x', url: '#x-placeholder' },
    { label: 'Discord', platform: 'discord', url: 'https://discord.gg/u8YB8aPav' },
  ] as SocialLink[],
};

export const navLinks = [
  { label: 'HOME', href: '#home', id: 'home' },
  { label: 'ABOUT', href: '#about', id: 'about' },
  { label: 'ROSTER', href: '#roster', id: 'roster' },
  { label: 'ACHIEVEMENTS', href: '#achievements', id: 'achievements' },
  { label: 'MERCH', href: '#merch', id: 'merch' },
  { label: 'MEDIA', href: '#media', id: 'media' },
] as const;

export const aboutContent = {
  eyebrow: '01 / ORGANISATION',
  headingLines: ['MORE THAN A TEAM.', 'A CULTURE. A COMMUNITY.', 'A LEGACY.'],
  intro:
    'Pirates Esports is an independent competitive organisation competing in Free Fire. Structured around discipline, clarity, and long-term ambition, we approach competitive gaming with the precision and restraint of a global brand.',
  vision:
    'To establish an enduring international esports organisation recognised equally for competitive composure, design excellence, and community integrity.',
  mission:
    'To discover, develop, and support committed players, coaches, and creative talent inside an environment built for sustained performance.',
  values: [
    {
      index: '01',
      title: 'Discipline',
      description:
        'Consistent preparation, structured reviews, and composed execution under tournament pressure.',
    },
    {
      index: '02',
      title: 'Independence',
      description:
        'Charting an original competitive and visual identity rather than mirroring industry noise.',
    },
    {
      index: '03',
      title: 'Accountability',
      description:
        'Clear ownership across leadership, coaching staff, roster, and creative operations.',
    },
    {
      index: '04',
      title: 'Longevity',
      description:
        'Building systems, talent pipelines, and partnerships designed to outlast single seasons.',
    },
  ],
  philosophy: {
    label: 'Competitive Philosophy',
    statement:
      'Matches are decided long before the final zone closes. We prioritise calm communication, tactical adaptability, and repeatable fundamentals over impulsive play.',
    pillars: ['Information Discipline', 'Cohesive Rotations', 'Review-Led Growth'],
  },
};
