import { describe, expect, it } from 'vitest';
import { currentMissionOption, missionGroups } from './mission-options.ts';
import { campaignLevelId } from './campaign-navigation.ts';
import { v2LevelId, v2Seed, V2_COUNT } from '../shared/machine-v2-id.ts';

describe('Mission selector options', () => {
  it('preserves unique stable IDs and the authored title', () => {
    const options = missionGroups().flatMap((group) => group.options);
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

  it('labels a wall board with its number', () => {
    const id = campaignLevelId('v3', 7)!;
    expect(currentMissionOption(id)).toEqual({ id, label: 'Walls and niches · 7' });
  });

  it('labels diverse V2 recommendations with their real seeds and restores an unlisted seed', () => {
    const options = missionGroups().find((group) => group.label === 'Generator V2')!.options;
    expect(options).toHaveLength(100);
    expect(v2Seed(options[0].id)).toBe(1);
    expect(options.some(({ id }) => v2Seed(id) > 100)).toBe(true);
    for (const { id, label } of options) expect(label).toBe('Generator V2 · seed ' + v2Seed(id));
    const id = v2LevelId(V2_COUNT);
    expect(currentMissionOption(id)).toEqual({ id, label: 'Generator V2 · seed ' + V2_COUNT });
  });
});
