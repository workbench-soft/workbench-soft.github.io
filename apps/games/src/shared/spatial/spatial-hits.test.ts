import { beforeAll, describe, expect, it } from 'vitest';
import { drainImpact } from '../machine-impacts.ts';
import { levelBlueprint } from '../machine-levels.ts';
import { advanceRun, createRun } from '../machine-run-lifecycle.ts';
import { drainSoundImpacts } from '../machine-sound-impacts.ts';
import type { MachineSoundImpact } from '../machine-sound-types.ts';
import type { Blueprint, Kind, Part } from '../machine.ts';
import { prepareSpace } from './rapier-load.ts';

const part = (id: string, kind: Kind, x: number, y: number): Part => ({ id, kind, x, y, a: 0 });
const scene = (space: Blueprint['space'], parts: Part[]): Blueprint => ({ space, parts, links: [] });
const drop = (space: Blueprint['space'], kind: Kind) =>
  scene(space, [part('cargo', kind, 300, 200), part('floor', 'longBeam', 300, 400)]);

/** Every sound of a run, with the tick it came on. */
function listen(design: Blueprint, ticks = 240, level = -1) {
  const live = createRun(design);
  const heard: (MachineSoundImpact & { tick: number; total: number })[] = [];
  for (let tick = 0; tick < ticks; tick++) {
    advanceRun(live, design, level);
    const total = drainImpact(live);
    for (const impact of drainSoundImpacts(live)) heard.push({ ...impact, tick, total });
  }
  return heard;
}

describe('impact sounds of a 3D run', () => {
  beforeAll(() => prepareSpace(drop('spatial', 'ball')));

  it.each([
    ['ball', 'metal'],
    ['crate', 'wood'],
    ['marble', 'glass'],
  ] as const)('gives a falling %s the first sound the 2D run gives it', (kind, material) => {
    const [flat] = listen(drop('planar', kind));
    const [deep] = listen(drop('spatial', kind));
    expect(flat).toMatchObject({ id: 'cargo', material });
    expect(deep).toMatchObject({ id: 'cargo', material });
    expect(Math.abs(deep.tick - flat.tick)).toBeLessThanOrEqual(3);
    expect(Math.abs(deep.level - flat.level)).toBeLessThan(0.15);
    expect(deep.total).toBe(deep.level);
  });

  it.each([
    ['2D', -329],
    ['3D', -406],
  ])('sounds a ball that hits the walls of a %s mission', (_name, level) => {
    const heard = listen(levelBlueprint(level), 240, level);
    expect(heard[0]).toMatchObject({ id: 'challenge-ball', material: 'metal' });
  });

  it('stays silent while a heavy part rests', () => {
    const heard = listen(drop('spatial', 'bowling'), 600);
    expect(heard.length).toBeGreaterThan(0);
    expect(heard.filter(({ tick }) => tick > 300)).toEqual([]);
  });
});
