export interface AchievementStat {
  id: string;
  label: string;
  value: string;
  note: string;
}

export interface AchievementEntry {
  id: string;
  year: string;
  tournamentName: string;
  placement: string;
  prizePool: string;
  tournamentLogo?: string;
  eventImage?: string;
  eventImages?: string[];
  description: string;
  tier: string;
}

/**
 * Editable placeholder statistics.
 * Replace placeholder strings with verified organisational figures.
 */
export const achievementStats: AchievementStat[] = [
  {
    id: 'tournaments',
    label: 'Tournaments Participated',
    value: '00',
    note: 'Editable placeholder',
  },
  {
    id: 'podiums',
    label: 'Podium Finishes',
    value: '00',
    note: 'Editable placeholder',
  },
  {
    id: 'championships',
    label: 'Championships',
    value: '00',
    note: 'Editable placeholder',
  },
  {
    id: 'earnings',
    label: 'Total Prize Earnings',
    value: 'TBD',
    note: 'Editable placeholder',
  },
];

/**
 * Placeholder tournament timeline entries.
 * Replace with verified Pirates Esports event results, logos, and event photography.
 */
export const achievements: AchievementEntry[] = [
  {
    id: 'achievement-slot-01',
    year: 'YEAR TBD',
    tournamentName: 'Tournament Entry 01',
    placement: 'Placement TBD',
    prizePool: 'Prize Pool TBD',
    tier: 'Tier / Circuit Placeholder',
    description:
      'Reserved slot for an official tournament campaign. Add event overview, format notes, key match moments, and roster credits here.',
  },
  {
    id: 'achievement-slot-02',
    year: 'YEAR TBD',
    tournamentName: 'Tournament Entry 02',
    placement: 'Placement TBD',
    prizePool: 'Prize Pool TBD',
    tier: 'Tier / Circuit Placeholder',
    description:
      'Reserved slot for an official tournament finish. Upload tournament logo and event photograph in src/assets/ to replace placeholder frames.',
  },
  {
    id: 'achievement-slot-03',
    year: 'YEAR TBD',
    tournamentName: 'Tournament Entry 03',
    placement: 'Placement TBD',
    prizePool: 'Prize Pool TBD',
    tier: 'Tier / Circuit Placeholder',
    description:
      'Reserved slot for a major regional or invitational appearance. Keep descriptions concise and fact-based once results are confirmed.',
  },
  {
    id: 'achievement-slot-04',
    year: 'YEAR TBD',
    tournamentName: 'Tournament Entry 04',
    placement: 'Placement TBD',
    prizePool: 'Prize Pool TBD',
    tier: 'Tier / Circuit Placeholder',
    description:
      'Reserved slot for future championship milestones as Pirates Esports progresses through national and international stages.',
  },
];
