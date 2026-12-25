import { campaignSeriesFor } from '../shared/machine-campaign-series.ts';
import { describe, expect, it } from 'vitest';
import { campaignLevelId, campaignMax } from './campaign-navigation.ts';
import { victoryModel } from './victory-model.ts';
import type { EditorState } from './state.ts';

const state = { level: -2, won: true, connected: true, member: undefined };

describe('Mission victory model', () => {
  it('requires authoritative victory and displays the next stable mission ID', () => {
    expect(victoryModel({ ...state, won: false })).toBeNull();
    const missions = campaignSeriesFor(-2)!.missions;
    const index = missions.findIndex((mission) => mission.replaces === -2);
    expect(victoryModel(state)).toMatchObject({
      title: 'Hamster express',
      next: missions[index + 1].id,
      canAdvance: true,
    });
  });

  it('prevents advancement when disconnected or view-only', () => {
    expect(victoryModel({ ...state, connected: false })?.canAdvance).toBe(false);
    const viewer = { role: 'viewer' } as EditorState['member'];
    expect(victoryModel({ ...state, member: viewer })?.canAdvance).toBe(false);
  });

  it('does not offer advancement beyond a generated series boundary', () => {
    const last = campaignLevelId('training', campaignMax('training'))!;
    expect(victoryModel({ ...state, level: last })).toMatchObject({ hasNext: false, canAdvance: false });
  });
});
