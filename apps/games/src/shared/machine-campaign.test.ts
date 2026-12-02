import { describe, expect, it } from 'vitest';
import { campaignLevel, FIRST_CAMPAIGN } from './machine-campaign.ts';
import { applyEdit } from './machine-commands.ts';
import { levelBlueprint, reached } from './machine-levels.ts';
import { bodies, PARTS } from './machine.ts';
import { step } from './machine-physics.ts';

function solves(index: number, withSolution: boolean) {
  const design = levelBlueprint(index);
  if (withSolution) {
    for (const part of campaignLevel(index).solution) {
      if (!applyEdit(design, index, { t: 'put', part })) throw new Error('Invalid reference solution: ' + index);
    }
  }
  const live = bodies(design);
  for (let tick = 0; tick < 900; tick++) {
    step(live, design.links);
    if (reached(index, live)) return true;
  }
  return false;
}

describe('Procedural campaign', () => {
  it('all first 100 missions have a physical solution using only their inventory', () => {
    const failed = [];
    for (let i = FIRST_CAMPAIGN; i < FIRST_CAMPAIGN + 100; i++) {
      if (!solves(i, true) || solves(i, false)) failed.push(i);
    }
    expect(failed).toEqual([]);
  }, 30000);

  it('generates deterministic missions beyond the campaign and rejects unlisted parts', () => {
    const index = 9234567;
    expect(campaignLevel(index)).toEqual(campaignLevel(index));
    expect(solves(index, true)).toBe(true);
    expect(
      applyEdit(levelBlueprint(index), index, {
        t: 'put',
        part: { id: 'extra', kind: 'hamster', x: 100, y: 100, a: 0 },
      }),
    ).toBe(false);
    expect(Object.keys(PARTS).length).toBeGreaterThanOrEqual(30);
  });
});
