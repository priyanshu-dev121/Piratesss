export type RoadmapStatus = 'completed' | 'in-progress' | 'upcoming';

export interface RoadmapMilestone {
  id: string;
  phase: string;
  title: string;
  timeframe: string;
  status: RoadmapStatus;
  summary: string;
  objectives: string[];
}

export const roadmapMilestones: RoadmapMilestone[] = [
  {
    id: 'foundation',
    phase: 'PHASE 01',
    title: 'Foundation',
    timeframe: 'Completed',
    status: 'completed',
    summary:
      'Establishing the Pirates Esports name, core leadership structure, internal guidelines, and founding Free Fire roster.',
    objectives: ['Organisational identity', 'Core leadership alignment', 'Initial digital presence'],
  },
  {
    id: 'competitive-growth',
    phase: 'PHASE 02',
    title: 'Competitive Growth',
    timeframe: 'In Progress',
    status: 'in-progress',
    summary:
      'Building a consistent scrim schedule, coaching methodology, and disciplined participation across structured circuits.',
    objectives: ['Structured VOD reviews', 'Consistent qualifier presence', 'Performance tracking'],
  },
  {
    id: 'team-expansion',
    phase: 'PHASE 03',
    title: 'Team Expansion',
    timeframe: 'Planned',
    status: 'upcoming',
    summary:
      'Strengthening substitute depth, analyst support, and evaluating long-term development rosters.',
    objectives: ['Reserve roster pathway', 'Coaching & analyst depth', 'Tryout framework'],
  },
  {
    id: 'brand-development',
    phase: 'PHASE 04',
    title: 'Brand Development',
    timeframe: 'Planned',
    status: 'upcoming',
    summary:
      'Expanding editorial storytelling, matchday visuals, documentary media, and official merchandise releases.',
    objectives: ['Official jersey collection', 'Creator network', 'Documentary storytelling'],
  },
  {
    id: 'partnerships',
    phase: 'PHASE 05',
    title: 'Partnerships',
    timeframe: 'Planned',
    status: 'upcoming',
    summary:
      'Aligning with forward-thinking brands, equipment providers, and community platforms through long-term collaborations.',
    objectives: ['Strategic sponsor deck', 'Co-branded campaigns', 'Community activations'],
  },
  {
    id: 'national-ambitions',
    phase: 'PHASE 06',
    title: 'National Ambitions',
    timeframe: 'Future Goal',
    status: 'upcoming',
    summary:
      'Competing consistently at premier national Free Fire events and establishing a recognised championship pedigree.',
    objectives: ['Premier national finals', 'Bootcamp infrastructure', 'Consistent top-tier ranking'],
  },
  {
    id: 'international-ambitions',
    phase: 'PHASE 07',
    title: 'International Ambitions',
    timeframe: 'Long-Term Horizon',
    status: 'upcoming',
    summary:
      'Representing the organisation on global stages with international calibre preparation, design, and professionalism.',
    objectives: ['Global tournament qualification', 'Cross-region partnerships', 'Enduring legacy'],
  },
];
