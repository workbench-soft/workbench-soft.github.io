import { campaignDimension, type CampaignDimension } from './mission-dimension.ts';
import { CAMPAIGN_CHAPTERS, CURATED_CAMPAIGN, curatedMission } from '../shared/machine-curated-campaign.ts';
import type { MissionDifficulty } from '../shared/machine-curated-types.ts';
import type { CampaignRecord } from './campaign-notebook-record.ts';
import type { RecentProject } from './recent-project-record.ts';
import { MAX_MISSION_STARS, missionStars } from './campaign-stars.ts';

export const DIFFICULTY_ORDER: readonly MissionDifficulty[] = [
  'Foundation',
  'Apprentice',
  'Engineer',
  'Inventor',
  'Master',
];
export type ChapterStatus = 'complete' | 'progress' | 'recommended' | 'open';
export type ChapterSummary = {
  id: number;
  total: number;
  dimension: CampaignDimension;
  done: number;
  skipped: number;
  stars: number;
  maxStars: number;
  easiest: MissionDifficulty;
  hardest: MissionDifficulty;
  minutes: number;
  status: ChapterStatus;
};
type Progress = { completed: ReadonlySet<number>; records: readonly CampaignRecord[]; skips: readonly number[] };

const rank = (difficulty: MissionDifficulty) => DIFFICULTY_ORDER.indexOf(difficulty);

export function chapterSummaries({ completed, records, skips }: Progress): ChapterSummary[] {
  const byLevel = new Map(records.map((record) => [record.level, record]));
  const skipped = new Set(skips);
  let recommended = false;
  return CAMPAIGN_CHAPTERS.map((chapter) => {
    const missions = CURATED_CAMPAIGN.filter((mission) => mission.chapter === chapter.id);
    const levels = missions.map((mission) => mission.difficulty).toSorted((a, b) => rank(a) - rank(b));
    const done = missions.filter((mission) => completed.has(mission.id)).length;
    const setAside = missions.filter((mission) => !completed.has(mission.id) && skipped.has(mission.id)).length;
    const stars = missions.reduce(
      (sum, mission) => sum + missionStars(completed.has(mission.id), mission.par, byLevel.get(mission.id)).count,
      0,
    );
    let status: ChapterStatus = done === missions.length ? 'complete' : done || setAside ? 'progress' : 'open';
    if (status !== 'complete' && !recommended) {
      recommended = true;
      if (status === 'open') status = 'recommended';
    }
    return {
      id: chapter.id,
      total: missions.length,
      dimension: campaignDimension(missions),
      done,
      skipped: setAside,
      stars,
      maxStars: missions.length * MAX_MISSION_STARS,
      easiest: levels[0] ?? 'Foundation',
      hardest: levels.at(-1) ?? 'Foundation',
      minutes: missions.reduce((sum, mission) => sum + mission.estimateMinutes, 0),
      status,
    };
  });
}

/** The first unsolved mission the player has not skipped, else the first unsolved one. */
export function recommendedPathMission(completed: ReadonlySet<number>, skips: readonly number[]) {
  const open = CURATED_CAMPAIGN.filter((mission) => !completed.has(mission.id));
  return open.find((mission) => !skips.includes(mission.id)) ?? open[0];
}

/** The curated mission seen most recently in a saved room or project on this device. */
export function lastCampaignMission(projects: readonly RecentProject[]) {
  const latest = projects
    .filter((project) => curatedMission(project.level))
    .toSorted((a, b) => b.lastSeen - a.lastSeen)[0];
  return latest && curatedMission(latest.level);
}
