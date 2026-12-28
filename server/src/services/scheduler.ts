import type { Model } from 'mongoose';
import { Player } from '../models/Player.js';
import { ManagementMember } from '../models/ManagementMember.js';
import { Achievement } from '../models/Achievement.js';
import { Jersey } from '../models/Jersey.js';
import { RoadmapMilestone } from '../models/RoadmapMilestone.js';
import { MediaItem } from '../models/MediaItem.js';
import { NewsArticle } from '../models/NewsArticle.js';
import { HallOfFameMember } from '../models/HallOfFame.js';
import { PlayerOfTheMonth } from '../models/PlayerOfTheMonth.js';

let timer: NodeJS.Timeout | null = null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SCHEDULED_MODELS: { name: string; model: Model<any> }[] = [
  { name: 'Players', model: Player },
  { name: 'Management', model: ManagementMember },
  { name: 'Achievements', model: Achievement },
  { name: 'Jerseys', model: Jersey },
  { name: 'Roadmap', model: RoadmapMilestone },
  { name: 'Media', model: MediaItem },
  { name: 'News', model: NewsArticle },
  { name: 'HallOfFame', model: HallOfFameMember },
  { name: 'PlayerOfTheMonth', model: PlayerOfTheMonth },
];

/**
 * Transitions scheduled drafts whose `scheduledPublishAt <= now` into `published`.
 * Safe to run repeatedly (idempotent atomic updateMany).
 */
export async function runScheduledPublishTick(now = new Date()): Promise<number> {
  let totalPublished = 0;
  for (const { name, model } of SCHEDULED_MODELS) {
    try {
      const update: Record<string, unknown> = {
        publishStatus: 'published',
        publishedAt: now,
        scheduledPublishAt: null,
      };
      if (name === 'News' || name === 'Media') {
        update.published = true;
      }
      if (name === 'Achievements') {
        update.status = 'published';
      }

      const result = await model.updateMany(
        {
          publishStatus: 'draft',
          scheduledPublishAt: { $ne: null, $lte: now },
        },
        { $set: update }
      );
      if (result.modifiedCount > 0) {
        totalPublished += result.modifiedCount;
        console.log(`[Scheduler] Auto-published ${result.modifiedCount} ${name} item(s).`);
      }
    } catch (err) {
      console.warn(`[Scheduler] Failed tick on ${name}:`, (err as Error).message);
    }
  }
  return totalPublished;
}

export function startPublicationScheduler(intervalMs = 60_000): void {
  if (timer) return;
  void runScheduledPublishTick();
  timer = setInterval(() => {
    void runScheduledPublishTick();
  }, intervalMs);
  timer.unref();
  console.log(`[Scheduler] Publication scheduler active (every ${intervalMs / 1000}s)`);
}

export function stopPublicationScheduler(): void {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}
