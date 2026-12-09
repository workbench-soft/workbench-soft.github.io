import { describe, expect, it } from 'vitest';
import { CURATED_CAMPAIGN } from '../shared/machine-curated-campaign.ts';
import { chapterSummaries, lastCampaignMission, recommendedPathMission } from './campaign-map-model.ts';
import { missionStars, starText } from './campaign-stars.ts';
import type { CampaignRecord } from './campaign-notebook-record.ts';
import type { RecentProject } from './recent-project-record.ts';

const chapter = (id: number) => CURATED_CAMPAIGN.filter((mission) => mission.chapter === id);
const record = (level: number, extra: Partial<CampaignRecord>) =>
  ({ level, attempts: 1, hintsUsed: 0, completed: true, ...extra }) as CampaignRecord;

describe('campaign stars', () => {
  it('awards one star per rule and none before a solve', () => {
    expect(missionStars(false, 2, record(1, { bestParts: 1 })).count).toBe(0);
    expect(missionStars(true, 2).count).toBe(2);
    expect(missionStars(true, 2, record(1, { bestParts: 2, hintsUsed: 2 })).count).toBe(3);
    expect(missionStars(true, 2, record(1, { bestParts: 3, hintsUsed: 3 }))).toMatchObject({ count: 1 });
    expect(starText(2)).toBe('★★☆');
    expect(starText(9)).toBe('★★★');
  });

  it('gives every curated mission a positive reference part count', () => {
    for (const mission of CURATED_CAMPAIGN) expect(mission.par).toBeGreaterThan(0);
  });
});

describe('campaign map model', () => {
  it('recommends the first unfinished chapter and keeps every chapter open', () => {
    const rows = chapterSummaries({ completed: new Set(chapter(1).map((m) => m.id)), records: [], skips: [] });
    expect(rows).toHaveLength(10);
    expect(rows[0]).toMatchObject({ status: 'complete', done: chapter(1).length });
    expect(rows[1]!.status).toBe('recommended');
    expect(rows.slice(2).every((row) => row.status === 'open')).toBe(true);
    expect(rows.reduce((sum, row) => sum + row.total, 0)).toBe(CURATED_CAMPAIGN.length);
  });

  it('counts skipped missions as progress and reports a difficulty range', () => {
    const skipped = chapter(3)[0]!.id;
    const rows = chapterSummaries({ completed: new Set(), records: [], skips: [skipped] });
    expect(rows[0]!.status).toBe('recommended');
    expect(rows[2]).toMatchObject({ status: 'progress', skipped: 1, done: 0 });
    expect(rows[9]!.hardest).toBe('Master');
  });

  it('adds stars from device records', () => {
    const first = chapter(1)[0]!;
    const records = [record(first.id, { bestParts: first.par })];
    const rows = chapterSummaries({ completed: new Set([first.id]), records, skips: [] });
    expect(rows[0]!.stars).toBe(3);
    expect(rows[0]!.maxStars).toBe(chapter(1).length * 3);
  });

  it('steps past skipped missions on the recommended path', () => {
    const [a, b] = CURATED_CAMPAIGN;
    expect(recommendedPathMission(new Set(), [a!.id])?.id).toBe(b!.id);
    const all = CURATED_CAMPAIGN.map((m) => m.id);
    expect(recommendedPathMission(new Set(), all)?.id).toBe(a!.id);
    expect(recommendedPathMission(new Set(all), [])).toBeUndefined();
  });

  it('continues the curated mission seen most recently', () => {
    const project = (level: number, lastSeen: number) => ({ level, lastSeen }) as RecentProject;
    const [a, b] = CURATED_CAMPAIGN;
    expect(lastCampaignMission([project(a!.id, 5), project(b!.id, 9), project(1, 20)])?.id).toBe(b!.id);
    expect(lastCampaignMission([project(1, 3)])).toBeUndefined();
  });
});
