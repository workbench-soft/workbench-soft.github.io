import { describe, expect, it } from 'vitest';
import { POWER_START, powerRemix } from './machine-power-remix.ts';
import { applyEdit } from './machine-commands.ts';
import { contacted } from './machine-contacts.ts';
import { levelBlueprint, reached, isLevel } from './machine-levels.ts';
import { bodies } from './machine.ts';
import { step } from './machine-physics.ts';

function wins(index: number, solve: boolean) {
  const design = levelBlueprint(index);
  const puzzle = powerRemix(index);
  if (solve) {
    for (const part of puzzle.solution) if (!applyEdit(design, index, { t: 'put', part })) throw Error('Inventory');
    for (const [from, to, targetPort] of puzzle.solutionWires ?? [])
      if (!applyEdit(design, index, { t: 'link', from, to, targetPort })) throw Error('Wire budget');
  }
  const live = bodies(design);
  for (let i = 0; i < 900; i++) {
    step(live, design.links);
    if (reached(index, live, (id, kind) => contacted(live, id, kind))) return true;
  }
  return false;
}
describe('Power lab generation', () => {
  it('solves all first 100 power challenges, but never empty designs', () => {
    const failed = [];
    for (let i = 0; i < 100; i++) if (!wins(POWER_START - i, true) || wins(POWER_START - i, false)) failed.push(i + 1);
    expect(failed).toEqual([]);
  }, 30000);
  it('supports distant stable seeds without reusing old authored or remix IDs', () => {
    const id = POWER_START - 879301;
    expect(isLevel(id)).toBe(true);
    expect(powerRemix(id)).toEqual(powerRemix(id));
    expect(wins(id, true)).toBe(true);
  });
});
