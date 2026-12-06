import { describe, expect, it } from 'vitest';
import { getLevel } from '../shared/machine-levels.ts';
import { objectiveRows } from './objective-model.ts';

describe('Mission objective display', () => {
  it('reports each objective exactly once and ignores invalid progress indices', () => {
    const mission = getLevel(-5);
    if (!mission) throw new Error('Missing twins mission');
    expect(mission.goals).toHaveLength(2);
    const rows = objectiveRows(mission, [1, 1, -1, 99], false);
    expect(rows.map((row) => row.done)).toEqual([false, true]);
    expect(rows[0].label).toMatch(/^Deliver /);
  });

  it('restores completed objectives from the authoritative victory flag', () => {
    const mission = getLevel(-5);
    if (!mission) throw new Error('Missing twins mission');
    expect(objectiveRows(mission, [], true).map((row) => row.done)).toEqual([true, true]);
    expect(objectiveRows(mission, [], false).map((row) => row.done)).toEqual([false, false]);
  });
});
