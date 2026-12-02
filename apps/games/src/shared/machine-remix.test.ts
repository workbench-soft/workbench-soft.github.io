import { describe, expect, it } from 'vitest';
import { REMIX_START, remixLevel } from './machine-remix.ts';
import { applyEdit } from './machine-commands.ts';
import { contacted } from './machine-contacts.ts';
import { levelBlueprint, reached } from './machine-levels.ts';
import { bodies } from './machine.ts';
import { step } from './machine-physics.ts';

function wins(index: number, solution: boolean) {
  const design = levelBlueprint(index);
  if (solution)
    for (const part of remixLevel(index).solution) {
      if (!applyEdit(design, index, { t: 'put', part })) throw Error('Inventory ' + index);
    }
  const live = bodies(design);
  for (let i = 0; i < 900; i++) {
    step(live, design.links);
    if (reached(index, live, (id, kind) => contacted(live, id, kind))) return true;
  }
  return false;
}

describe('Invention remix', () => {
  it('solves every first 100 generated invention combinations, but never the empty scene', () => {
    const failed = [];
    for (let i = REMIX_START; i < REMIX_START + 100; i++) {
      if (!wins(i, true) || wins(i, false)) failed.push(remixLevel(i).level.title);
    }
    expect(failed).toEqual([]);
  }, 30000);
  it('uses multiple mechanisms even within the first difficulty tier', () => {
    const titles = Array.from({ length: 20 }, (_, i) => remixLevel(REMIX_START + i).level.title.split(' / ')[1]);
    expect(new Set(titles).size).toBeGreaterThanOrEqual(3);
  });
  it('keeps the same deterministic seed and supports distant generated missions', () => {
    const index = REMIX_START + 839201;
    expect(remixLevel(index)).toEqual(remixLevel(index));
    expect(wins(index, true)).toBe(true);
  });
});
