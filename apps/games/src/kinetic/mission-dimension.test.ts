import { describe, expect, it } from 'vitest';
import { AUTHORED_LEVELS, authoredId } from '../shared/machine-authored-public.ts';
import { CAMPAIGN_SERIES } from '../shared/machine-campaign-series.ts';
import { campaignDimension, dimensionOf, missionDimension } from './mission-dimension.ts';

describe('Physics mode discovery', () => {
  it('labels every authored mission from its real physics space', () => {
    for (const [index, level] of AUTHORED_LEVELS.entries()) {
      expect(missionDimension(authoredId(index))).toBe(level.space === 'spatial' ? '3D' : '2D');
    }
    expect(dimensionOf()).toBe('2D');
  });

  it('preserves a fully spatial independent campaign and distinguishes mixed campaigns', () => {
    const depth = CAMPAIGN_SERIES.find(({ id }) => id === 'depth')!;
    expect(depth.missions.length).toBeGreaterThanOrEqual(6);
    expect(depth.missions.every(({ id }) => missionDimension(id) === '3D')).toBe(true);
    expect(campaignDimension(depth.missions)).toBe('3D');
    expect(campaignDimension(CAMPAIGN_SERIES.find(({ id }) => id === 'gravity')!.missions)).toBe('2D / 3D');
    expect(campaignDimension(CAMPAIGN_SERIES.find(({ id }) => id === 'logic')!.missions)).toBe('2D');
  });
});
