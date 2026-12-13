import { describe, expect, it } from 'vitest';
import { CURATED_CAMPAIGN } from './machine-curated-campaign.ts';
import {
  CAMPAIGN_SERIES,
  campaignSeriesFor,
  seriesNextMission,
  seriesProgress,
  seriesRecommended,
} from './machine-campaign-series.ts';

describe('Independent campaigns', () => {
  it('assigns every curated mission to exactly one stable route', () => {
    const ids = CAMPAIGN_SERIES.flatMap((series) => series.missions.map((mission) => mission.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.toSorted((a, b) => a - b)).toEqual(CURATED_CAMPAIGN.map((m) => m.id).toSorted((a, b) => a - b));
    for (const series of CAMPAIGN_SERIES) {
      expect(series.missions.length).toBeGreaterThan(0);
      for (const mission of series.missions) expect(campaignSeriesFor(mission.id)).toBe(series);
      expect(seriesNextMission(series.missions.at(-1)!.id)).toBeUndefined();
    }
  });

  it('starts any route independently and advances only its own completed missions', () => {
    const [first, second] = CAMPAIGN_SERIES;
    const completed = new Set([second!.missions[0]!.id]);
    expect(seriesRecommended(first!, completed, [])?.id).toBe(first!.missions[0]!.id);
    expect(seriesRecommended(second!, completed, [])?.id).toBe(second!.missions[1]!.id);
    expect(seriesProgress(first!, completed).done).toBe(0);
    expect(seriesProgress(second!, completed).done).toBe(1);
  });

  it('awards one trophy only after all of its missions are complete, never from skips', () => {
    const [first, second] = CAMPAIGN_SERIES;
    const ids = first!.missions.map((mission) => mission.id);
    const partial = new Set(ids.slice(0, -1));
    expect(seriesProgress(first!, partial).earned).toBe(false);
    expect(seriesRecommended(first!, partial, ids)?.id).toBe(ids.at(-1));
    const completed = new Set(ids);
    expect(seriesProgress(first!, completed).earned).toBe(true);
    expect(seriesRecommended(first!, completed, [])).toBeUndefined();
    expect(seriesProgress(second!, completed).earned).toBe(false);
  });
});
