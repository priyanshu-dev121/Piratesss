import React, { createContext, useContext, useEffect, useState } from 'react';
import { fetchPublicJson } from '../services/api';
import { extractImageUrl } from '../utils/cloudinary';
import { extractYouTubeId } from '../utils/video';
import { aboutContent, siteConfig, type SocialLink } from '../data/site';
import { managementMembers as fallbackManagement, type ManagementMember } from '../data/management';
import { players as fallbackPlayers, type Player } from '../data/players';
import {
  achievements as fallbackAchievements,
  achievementStats as fallbackStats,
  type AchievementEntry,
  type AchievementStat,
} from '../data/achievements';
import { roadmapMilestones as fallbackRoadmap, type RoadmapMilestone } from '../data/roadmap';
import { merchProducts as fallbackMerch, type MerchProduct } from '../data/merchandise';
import { mediaItems as fallbackMedia, type MediaItem } from '../data/media';
import { newsItems as fallbackNews, type NewsItem } from '../data/news';
import { partnerSlots as fallbackPartners, type PartnerSlot } from '../data/partners';

export interface SectionVisibility {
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

export interface HallOfFameEntry {
  id: string;
  ign: string;
  realName: string;
  role: string;
  activeYears: string;
  biography: string;
  notableAchievements: string[];
  image?: string;
}

export interface PotmEntry {
  id: string;
  ign: string;
  role: string;
  month: number;
  year: number;
  image?: string;
  achievementDescription: string;
  recognitionReason: string;
}

export interface UpcomingTournamentEntry {
  id: string;
  tournamentName: string;
  tournamentDate: string;
  participationStatus: string;
  tier: string;
  notes: string;
}

export interface PublicSettings {
  orgName: string;
  shortName: string;
  gameTitle: string;
  logoUrl: string;
  tagline: string;
  heroEyebrow: string;
  heroHeadingLines: string[];
  heroDescription: string;
  aboutIntro: string;
  vision: string;
  mission: string;
  philosophyStatement: string;
  philosophyPillars: string[];
  values: { index: string; title: string; description: string }[];
  contactEmail: string;
  partnershipsEmail: string;
  whatsappNumber: string;
  regionPlaceholder: string;
  yearFoundedPlaceholder: string;
  footerDescription: string;
  stats: AchievementStat[];
  socials: SocialLink[];
  sectionVisibility: SectionVisibility;
}

interface ContentContextValue {
  settings: PublicSettings;
  players: Player[];
  management: ManagementMember[];
  achievements: AchievementEntry[];
  upcomingTournaments: UpcomingTournamentEntry[];
  hallOfFame: HallOfFameEntry[];
  playerOfTheMonth: { current: PotmEntry | null; archive: PotmEntry[] };
  roadmap: RoadmapMilestone[];
  merch: MerchProduct[];
  media: MediaItem[];
  news: NewsItem[];
  partners: PartnerSlot[];
  isLiveApi: boolean;
  isLoading: boolean;
}

const defaultVisibility: SectionVisibility = {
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

const defaultSettings: PublicSettings = {
  orgName: siteConfig.name,
  shortName: siteConfig.shortName,
  gameTitle: siteConfig.gameTitle,
  logoUrl: '',
  tagline: siteConfig.tagline,
  heroEyebrow: 'Independent Organisation',
  heroHeadingLines: ["We don't follow", 'the current.', 'We command the waves.'],
  heroDescription: siteConfig.description,
  aboutIntro: aboutContent.intro,
  vision: aboutContent.vision,
  mission: aboutContent.mission,
  philosophyStatement: aboutContent.philosophy.statement,
  philosophyPillars: aboutContent.philosophy.pillars,
  values: aboutContent.values,
  contactEmail: siteConfig.contactEmail,
  partnershipsEmail: siteConfig.partnershipsEmail,
  whatsappNumber: siteConfig.whatsappNumber,
  regionPlaceholder: siteConfig.regionPlaceholder,
  yearFoundedPlaceholder: siteConfig.yearFoundedPlaceholder,
  footerDescription: siteConfig.description,
  stats: fallbackStats,
  socials: siteConfig.socials,
  sectionVisibility: defaultVisibility,
};

const ContentContext = createContext<ContentContextValue>({
  settings: defaultSettings,
  players: fallbackPlayers,
  management: fallbackManagement,
  achievements: fallbackAchievements,
  upcomingTournaments: [],
  hallOfFame: [],
  playerOfTheMonth: { current: null, archive: [] },
  roadmap: fallbackRoadmap,
  merch: fallbackMerch,
  media: fallbackMedia,
  news: fallbackNews,
  partners: fallbackPartners,
  isLiveApi: false,
  isLoading: true,
});

// Clean adapters mapping canonical MongoDB Atlas fields into unchanged public UI props
function mapSettings(raw: Record<string, unknown>): PublicSettings {
  return {
    ...defaultSettings,
    orgName: String(raw.organisationName ?? raw.orgName ?? defaultSettings.orgName),
    logoUrl: String(raw.logoUrl ?? ''),
    tagline: String(raw.tagline ?? defaultSettings.tagline),
    heroHeadingLines: Array.isArray(raw.heroHeading)
      ? (raw.heroHeading as string[])
      : defaultSettings.heroHeadingLines,
    heroDescription: String(raw.heroDescription ?? defaultSettings.heroDescription),
    aboutIntro: String(raw.aboutDescription ?? defaultSettings.aboutIntro),
    vision: String(raw.vision || defaultSettings.vision),
    mission: String(raw.mission || defaultSettings.mission),
    philosophyStatement: String(raw.philosophyStatement || defaultSettings.philosophyStatement),
    contactEmail: String(raw.contactEmail ?? defaultSettings.contactEmail),
    whatsappNumber: String(raw.whatsappNumber ?? defaultSettings.whatsappNumber),
    socials:
      Array.isArray(raw.socialLinks) && raw.socialLinks.length > 0
        ? (raw.socialLinks as SocialLink[])
        : defaultSettings.socials,
    footerDescription: String(raw.footerDescription ?? defaultSettings.footerDescription),
    stats: Array.isArray(raw.homepageStatistics) && raw.homepageStatistics.length > 0
      ? (raw.homepageStatistics as AchievementStat[])
      : defaultSettings.stats,
    sectionVisibility:
      raw.sectionVisibility && typeof raw.sectionVisibility === 'object'
        ? { ...defaultVisibility, ...(raw.sectionVisibility as Partial<SectionVisibility>) }
        : defaultVisibility,
  };
}

function mapPlayer(raw: Record<string, unknown>, idx: number): Player {
  const rosterType = (raw.rosterType as Player['status']) || 'active';
  return {
    id: String(raw.slug || raw._id || `player-${idx}`),
    slot: `ROSTER · ${String(idx + 1).padStart(2, '0')}`,
    ign: String(raw.ign ?? ''),
    realName: String(raw.realName ?? 'Name Pending'),
    division: raw.division === 'girls' ? 'girls' : 'boys',
    role: String(raw.role ?? 'Rusher'),
    jerseyNumber: String(raw.jerseyNumber ?? '—'),
    status: rosterType,
    tenure:
      typeof raw.tenure === 'string' && raw.tenure.trim()
        ? raw.tenure.trim()
        : rosterType === 'former'
          ? 'Former Player'
          : rosterType === 'substitute'
            ? 'Substitute Roster'
            : 'Active Roster',
    image: extractImageUrl(raw.profileImage),
    galleryImages: Array.isArray(raw.galleryImages)
      ? (raw.galleryImages as unknown[])
          .map(extractImageUrl)
          .filter((u): u is string => Boolean(u))
      : [],
    gameplayVideos: Array.isArray(raw.gameplayVideos)
      ? (raw.gameplayVideos as unknown[]).map((v) => String(v || '').trim()).filter(Boolean)
      : [],
    bio: String(raw.biography ?? ''),
    notes: Array.isArray(raw.profileNotes)
      ? (raw.profileNotes as unknown[]).map((n) => String(n || '').trim()).filter(Boolean)
      : [],
    socials: Array.isArray(raw.socialLinks) ? (raw.socialLinks as SocialLink[]) : [],
  };
}

function inferDepartment(designation: string): ManagementMember['department'] {
  const d = designation.toLowerCase();
  if (
    d.includes('coach') ||
    d.includes('analyst') ||
    d.includes('manager') && !d.includes('social')
  ) {
    return 'Competitive';
  }
  if (d.includes('social') || d.includes('design') || d.includes('media') || d.includes('content') || d.includes('creative')) {
    return 'Creative';
  }
  return 'Executive';
}

function mapManagement(raw: Record<string, unknown>, idx: number): ManagementMember {
  const designation = String(raw.designation ?? '');
  return {
    id: String(raw._id || `mgmt-${idx}`),
    slot: `LEAD · ${String(idx + 1).padStart(2, '0')}`,
    name: String(raw.name ?? 'Name Pending'),
    designation,
    department: inferDepartment(designation),
    image: extractImageUrl(raw.profileImage),
    description: String(raw.biography ?? ''),
    socials: Array.isArray(raw.socialLinks) ? (raw.socialLinks as SocialLink[]) : [],
  };
}

function mapAchievement(raw: Record<string, unknown>, idx: number): AchievementEntry {
  const images = Array.isArray(raw.eventImages)
    ? (raw.eventImages as unknown[]).map(extractImageUrl).filter((u): u is string => Boolean(u))
    : [];
  return {
    id: String(raw._id || `ach-${idx}`),
    year: String(raw.tournamentDate ?? 'YEAR TBD'),
    tournamentName: String(raw.tournamentName ?? ''),
    placement: String(raw.position ?? 'Placement TBD'),
    prizePool: String(raw.prizeMoney ?? 'TBD'),
    tournamentLogo: extractImageUrl(raw.tournamentLogo),
    eventImage: images[0],
    eventImages: images,
    description: String(raw.description ?? ''),
    tier: raw.featured ? 'Featured Event' : 'Official Circuit',
  };
}

function mapJersey(raw: Record<string, unknown>, idx: number): MerchProduct {
  const availRaw = String(raw.availability ?? 'Coming Soon');
  const availability: MerchProduct['availability'] =
    availRaw === 'Archive'
      ? 'Archive Slot'
      : availRaw === 'Pre-Order'
        ? 'Pre-Order Slot'
        : availRaw === 'In Stock'
          ? 'In Stock'
          : availRaw === 'Out of Stock'
            ? 'Out of Stock'
            : 'Coming Soon';

  return {
    id: String(raw.slug || raw._id || `kit-${idx}`),
    code: `KIT · ${String(idx + 1).padStart(2, '0')}`,
    name: String(raw.productName ?? ''),
    edition: String(raw.category ?? 'Jersey'),
    price: String(raw.price ?? 'Price TBD'),
    availability,
    sizes: Array.isArray(raw.availableSizes) ? (raw.availableSizes as string[]) : ['S', 'M', 'L', 'XL'],
    frontImage: extractImageUrl(raw.frontImage),
    backImage: extractImageUrl(raw.backImage),
    galleryImages: Array.isArray(raw.additionalImages)
      ? (raw.additionalImages as unknown[])
          .map(extractImageUrl)
          .filter((u): u is string => Boolean(u))
      : [],
    description: String(raw.description ?? ''),
    details: raw.inventory ? [`Available stock: ${String(raw.inventory)}`] : ['Official Pirates Esports release'],
  };
}

function mapRoadmap(raw: Record<string, unknown>, idx: number): RoadmapMilestone {
  return {
    id: String(raw._id || `rm-${idx}`),
    phase: `PHASE ${String(idx + 1).padStart(2, '0')}`,
    title: String(raw.title ?? ''),
    timeframe: String(raw.date ?? 'Planned'),
    status: (raw.status as RoadmapMilestone['status']) || 'upcoming',
    summary: String(raw.description ?? ''),
    objectives: [],
  };
}

function mapMedia(raw: Record<string, unknown>, idx: number): MediaItem {
  const category = (raw.category as MediaItem['category']) || 'highlights';
  const mediaType = String(raw.mediaType ?? 'image');
  const mediaUrl = raw.mediaUrl ? String(raw.mediaUrl).trim() : '';
  const ytId = mediaUrl ? extractYouTubeId(mediaUrl) : null;
  const thumb =
    extractImageUrl(raw.thumbnail) ||
    (mediaType === 'image' ? extractImageUrl(raw.mediaUrl) : undefined) ||
    (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : undefined);
  return {
    id: String(raw._id || `media-${idx}`),
    title: String(raw.title ?? ''),
    category,
    categoryLabel: category.charAt(0).toUpperCase() + category.slice(1),
    format: mediaType.toUpperCase(),
    date: 'LIVE',
    aspect: 'wide',
    image: thumb,
    externalUrl: mediaUrl || undefined,
    caption: String(raw.description ?? ''),
  };
}

function mapNews(raw: Record<string, unknown>, idx: number): NewsItem {
  return {
    id: String(raw.slug || raw._id || `news-${idx}`),
    title: String(raw.title ?? ''),
    date: raw.publishedAt ? new Date(String(raw.publishedAt)).toLocaleDateString() : 'DATE TBD',
    category: (raw.category as NewsItem['category']) || 'Organisation',
    readTime: '2 min read',
    image: extractImageUrl(raw.coverImage),
    excerpt: String(raw.description ?? ''),
    content: Array.isArray(raw.content) ? (raw.content as string[]) : [],
  };
}

function mapSponsor(raw: Record<string, unknown>, idx: number): PartnerSlot {
  return {
    id: String(raw._id || `sp-${idx}`),
    slotLabel: `PARTNER · ${String(idx + 1).padStart(2, '0')}`,
    name: String(raw.name ?? 'Open Slot'),
    tier: 'Official Partner',
    description: String(raw.description ?? ''),
    websiteUrl: raw.website ? String(raw.website) : undefined,
    logo: extractImageUrl(raw.logo),
  };
}

function mapHallOfFame(raw: Record<string, unknown>, idx: number): HallOfFameEntry {
  return {
    id: String(raw.slug || raw._id || `hof-${idx}`),
    ign: String(raw.ign ?? ''),
    realName: String(raw.realName ?? ''),
    role: String(raw.role ?? ''),
    activeYears: String(raw.activeYears ?? ''),
    biography: String(raw.biography ?? ''),
    notableAchievements: Array.isArray(raw.notableAchievements)
      ? (raw.notableAchievements as string[])
      : [],
    image: extractImageUrl(raw.profileImage),
  };
}

function mapPotm(raw: Record<string, unknown>, idx: number): PotmEntry {
  return {
    id: String(raw._id || `potm-${idx}`),
    ign: String(raw.ign ?? ''),
    role: String(raw.role ?? ''),
    month: Number(raw.month ?? 1),
    year: Number(raw.year ?? new Date().getFullYear()),
    image: extractImageUrl(raw.recognitionImage),
    achievementDescription: String(raw.achievementDescription ?? ''),
    recognitionReason: String(raw.recognitionReason ?? ''),
  };
}

function mapUpcomingTournament(raw: Record<string, unknown>, idx: number): UpcomingTournamentEntry {
  return {
    id: String(raw._id || `upcoming-${idx}`),
    tournamentName: String(raw.tournamentName ?? ''),
    tournamentDate: String(raw.tournamentDate ?? ''),
    participationStatus: String(raw.participationStatus ?? 'Confirmed'),
    tier: String(raw.tier ?? 'Official Circuit'),
    notes: String(raw.notes ?? ''),
  };
}

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ContentContextValue>({
    settings: defaultSettings,
    players: fallbackPlayers,
    management: fallbackManagement,
    achievements: fallbackAchievements,
    upcomingTournaments: [],
    hallOfFame: [],
    playerOfTheMonth: { current: null, archive: [] },
    roadmap: fallbackRoadmap,
    merch: fallbackMerch,
    media: fallbackMedia,
    news: fallbackNews,
    partners: fallbackPartners,
    isLiveApi: false,
    isLoading: true,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function hydrate() {
      const results = await Promise.allSettled([
        fetchPublicJson<{ settings: Record<string, unknown> }>('/public/settings', controller.signal),
        fetchPublicJson<{ items: Record<string, unknown>[] }>('/public/players', controller.signal),
        fetchPublicJson<{ items: Record<string, unknown>[] }>('/public/management', controller.signal),
        fetchPublicJson<{ items: Record<string, unknown>[] }>('/public/achievements', controller.signal),
        fetchPublicJson<{ items: Record<string, unknown>[] }>('/public/roadmap', controller.signal),
        fetchPublicJson<{ items: Record<string, unknown>[] }>('/public/jerseys', controller.signal),
        fetchPublicJson<{ items: Record<string, unknown>[] }>('/public/media', controller.signal),
        fetchPublicJson<{ items: Record<string, unknown>[] }>('/public/news', controller.signal),
        fetchPublicJson<{ items: Record<string, unknown>[] }>('/public/sponsors', controller.signal),
        fetchPublicJson<{ items: Record<string, unknown>[] }>('/public/hall-of-fame', controller.signal),
        fetchPublicJson<{ current: Record<string, unknown> | null; archive: Record<string, unknown>[] }>(
          '/public/player-of-the-month',
          controller.signal
        ),
        fetchPublicJson<{ items: Record<string, unknown>[] }>(
          '/public/upcoming-tournaments',
          controller.signal
        ),
      ]);

      if (controller.signal.aborted) return;
      if (!results.some((r) => r.status === 'fulfilled')) {
        setState((prev) => ({ ...prev, isLoading: false }));
        return;
      }

      setState((prev) => ({
        settings:
          results[0].status === 'fulfilled' && results[0].value.settings
            ? mapSettings(results[0].value.settings)
            : prev.settings,
        players:
          results[1].status === 'fulfilled' && results[1].value.items.length > 0
            ? results[1].value.items.map(mapPlayer)
            : prev.players,
        management:
          results[2].status === 'fulfilled' && results[2].value.items.length > 0
            ? results[2].value.items.map(mapManagement)
            : prev.management,
        achievements:
          results[3].status === 'fulfilled' && results[3].value.items.length > 0
            ? results[3].value.items.map(mapAchievement)
            : prev.achievements,
        roadmap:
          results[4].status === 'fulfilled' && results[4].value.items.length > 0
            ? results[4].value.items.map(mapRoadmap)
            : prev.roadmap,
        merch:
          results[5].status === 'fulfilled' && results[5].value.items.length > 0
            ? results[5].value.items.map(mapJersey)
            : prev.merch,
        media:
          results[6].status === 'fulfilled' && results[6].value.items.length > 0
            ? results[6].value.items.map(mapMedia)
            : prev.media,
        news:
          results[7].status === 'fulfilled' && results[7].value.items.length > 0
            ? results[7].value.items.map(mapNews)
            : prev.news,
        partners:
          results[8].status === 'fulfilled'
            ? results[8].value.items.map(mapSponsor)
            : prev.partners,
        hallOfFame:
          results[9].status === 'fulfilled'
            ? results[9].value.items.map(mapHallOfFame)
            : prev.hallOfFame,
        playerOfTheMonth:
          results[10].status === 'fulfilled'
            ? {
                current: results[10].value.current ? mapPotm(results[10].value.current, 0) : null,
                archive: (results[10].value.archive || []).map(mapPotm),
              }
            : prev.playerOfTheMonth,
        upcomingTournaments:
          results[11].status === 'fulfilled'
            ? results[11].value.items.map(mapUpcomingTournament)
            : prev.upcomingTournaments,
        isLiveApi: true,
        isLoading: false,
      }));
    }

    void hydrate();
    return () => controller.abort();
  }, []);

  return <ContentContext.Provider value={state}>{children}</ContentContext.Provider>;
};

export function useContent(): ContentContextValue {
  return useContext(ContentContext);
}
