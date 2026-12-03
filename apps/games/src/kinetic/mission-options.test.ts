import { describe, expect, it } from 'vitest';
import { currentMissionOption, missionGroups } from './mission-options.ts';
import { campaignLevelId } from './campaign-navigation.ts';

describe('Mission selector options', () => {
  it('preserves unique stable IDs and the authored title', () => {
    const options = missionGroups.flatMap((group) => group.options);
    expect(new Set(options.map(({ id }) => id)).size).toBe(options.length);
    expect(options.find(({ id }) => id === -2)?.label).toBe('Hamster express');
    for (const { id } of options) expect(currentMissionOption(id)).toBeUndefined();
    expect(currentMissionOption(-1)).toBeUndefined();
  });

  it('adds a single option for a remote or restored mission outside the initial range', () => {
    for (const [kind, label] of [
      ['power', 'Power lab '],
      ['remix', 'Remix '],
      ['training', 'Mission '],
    ] as const) {
      const id = campaignLevelId(kind, 101);
      if (id === undefined) throw new Error('Missing mission');
      expect(currentMissionOption(id)).toEqual({ id, label: label + '101' });
    }
  });
});
