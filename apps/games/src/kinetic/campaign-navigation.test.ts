import { V3_END } from '../shared/machine-v3-id.ts';
import { describe, expect, it } from 'vitest';
import { curatedMission } from '../shared/machine-curated-campaign.ts';
import { CAMPAIGN_SERIES } from '../shared/machine-campaign-series.ts';
import { AUTHORED, authoredId } from '../shared/machine-authored.ts';
import { FIRST_CAMPAIGN, MAX_LEVEL } from '../shared/machine-levels.ts';
import { POWER_START } from '../shared/machine-power-remix.ts';
import { REMIX_START } from '../shared/machine-remix.ts';
import { V2_START, V2_END } from '../shared/machine-v2-id.ts';
import { campaignAddress, campaignLevelId, campaignMax, nextMission } from './campaign-navigation.ts';

describe('Campaign navigation', () => {
  it('round trips the first and last mission of each series', () => {
    for (const kind of ['training', 'remix', 'power', 'v2', 'v3'] as const) {
      for (const number of [1, campaignMax(kind)]) {
        const id = campaignLevelId(kind, number);
        expect(id).toBeDefined();
        expect(campaignAddress(id!)).toEqual({ kind, number });
      }
    }
    expect(campaignLevelId('training', 1)).toBe(FIRST_CAMPAIGN);
    expect(campaignLevelId('remix', 1)).toBe(REMIX_START);
    expect(campaignLevelId('power', 1)).toBe(POWER_START);
    expect(campaignLevelId('remix', campaignMax('remix'))).toBe(MAX_LEVEL);
    expect(campaignLevelId('power', campaignMax('power'))).toBe(-MAX_LEVEL);
    expect(campaignLevelId('v2', 1)).toBe(V2_START);
    expect(campaignLevelId('v2', campaignMax('v2'))).toBe(V2_END);
  });

  it('rejects invalid numbers and never crosses a series boundary', () => {
    for (const kind of ['training', 'remix', 'power', 'v2', 'v3'] as const) {
      for (const number of [0, -1, NaN, Infinity, 1.5, campaignMax(kind) + 1]) {
        expect(campaignLevelId(kind, number)).toBeUndefined();
      }
      const last = campaignLevelId(kind, campaignMax(kind))!;
      expect(nextMission(last)).toBe(last);
    }
    expect(nextMission(REMIX_START - 1)).toBe(REMIX_START - 1);
    expect(campaignAddress(V2_START + 1)).toBeUndefined();
    expect(campaignAddress(V2_END - 1)).toEqual({ kind: 'v3', number: 1 });
    expect(campaignAddress(V3_END - 1)).toBeUndefined();
  });

  it('advances authored and classic missions without changing stable IDs', () => {
    for (const series of CAMPAIGN_SERIES) {
      for (const [index, mission] of series.missions.entries())
        expect(nextMission(mission.id)).toBe(series.missions[index + 1]?.id ?? mission.id);
    }
    const legacy = AUTHORED.findIndex((_mission, index) => !curatedMission(authoredId(index)));
    expect(nextMission(authoredId(legacy))).toBe(authoredId(legacy + 1));
    expect(nextMission(2)).toBe(FIRST_CAMPAIGN);
    expect(nextMission(POWER_START)).toBe(POWER_START - 1);
    expect(nextMission(V2_START)).toBe(V2_START - 1);
    expect(campaignAddress(-1)).toBeUndefined();
  });
});
