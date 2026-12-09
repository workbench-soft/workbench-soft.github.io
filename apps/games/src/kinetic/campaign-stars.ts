import type { CampaignRecord } from './campaign-notebook-record.ts';

export const MAX_MISSION_STARS = 3;
/** The third hint is the step by step explanation. Solving with it shown earns no hint star. */
const HINT_STAR_LIMIT = 2;

export type MissionStars = { solved: boolean; hints: boolean; efficient: boolean; count: number };

/**
 * Stars for one curated mission from device progress. Winning needs none of them:
 * a solve earns one, a solve without the step by step hint earns one,
 * and a best design at or below the reference part count earns one.
 */
export function missionStars(solved: boolean, par: number, record?: CampaignRecord): MissionStars {
  if (!solved) return { solved, hints: false, efficient: false, count: 0 };
  const hints = (record?.hintsUsed ?? 0) <= HINT_STAR_LIMIT;
  const efficient = record?.bestParts !== undefined && record.bestParts <= par;
  return { solved, hints, efficient, count: 1 + Number(hints) + Number(efficient) };
}

export function starText(count: number, max = MAX_MISSION_STARS): string {
  const earned = Math.max(0, Math.min(count, max));
  return '★'.repeat(earned) + '☆'.repeat(max - earned);
}
