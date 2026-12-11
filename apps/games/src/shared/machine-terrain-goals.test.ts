import { describe, expect, it } from 'vitest';
import { bodies, type Part } from './machine.ts';
import { step } from './machine-physics.ts';
import { evaluateLevelGoals } from './machine-objectives.ts';
import { bindLevelTerrain } from './machine-terrain-physics.ts';
import { terrainFailure } from './machine-hole-goal.ts';
import { physicsEventTrace } from './machine-physics-events.ts';
import type { Level } from './machine-level-types.ts';

const ball: Part = { id: 'challenge-ball', kind: 'ball', x: 300, y: 100, a: 0 };
const base: Level = {
  title: 'Hole',
  description: 'Drop the ball in the hole.',
  budget: 0,
  parts: [ball],
  goals: [{ id: 'challenge-ball', kind: 'hole', x: 300, y: 400 }],
  terrain: [
    { id: 'floor-a', shape: 'box', material: 'stone', x: 131, y: 410, size: { w: 262, h: 20 } },
    { id: 'floor-b', shape: 'box', material: 'stone', x: 469, y: 410, size: { w: 262, h: 20 } },
  ],
};

const gate = (id: string, order: number, y: number) =>
  ({ id, kind: 'gate', order, x: 300, y, size: { w: 80, h: 30 } }) as const;

function run(level: Level, parts = level.parts, ticks = 240) {
  const live = bodies({ parts: parts.map((part) => ({ ...part })), links: [] });
  bindLevelTerrain(live, level);
  let firstWin = -1;
  for (let tick = 1; tick <= ticks; tick++) {
    step(live, []);
    if (evaluateLevelGoals(level, live) && firstWin < 0) firstWin = tick;
  }
  return { live, firstWin };
}

describe('W17 CH01 terrain goals', () => {
  it('counts a hole only after the ball settles inside the cup', () => {
    const { live, firstWin } = run(base);
    const body = live[0];
    expect(body.y).toBeGreaterThan(400);
    expect(body.y).toBeLessThan(440);
    expect(firstWin).toBeGreaterThan(30);
  });

  it('keeps a ball off the goal when it lands on the floor beside the hole', () => {
    const { live, firstWin } = run(base, [{ ...ball, x: 120 }]);
    expect(live[0].y).toBeLessThan(400);
    expect(firstWin).toBe(-1);
  });

  it('fails the run with a reason when the ball touches a hazard', () => {
    const level: Level = { ...base, zones: [{ id: 'spikes', kind: 'hazard', x: 300, y: 250, size: { w: 80, h: 20 } }] };
    const { live, firstWin } = run(level);
    expect(firstWin).toBe(-1);
    expect(terrainFailure(level, live)).toEqual({ code: 'hazard', partId: 'challenge-ball', zoneId: 'spikes' });
    expect(physicsEventTrace(live).events.some((event) => event.type === 'hazard')).toBe(true);
  });

  it('requires gates in their order', () => {
    const inOrder: Level = { ...base, zones: [gate('gate-a', 1, 200), gate('gate-b', 2, 300)] };
    expect(run(inOrder).firstWin).toBeGreaterThan(0);
    const reversed: Level = { ...base, zones: [gate('gate-a', 2, 200), gate('gate-b', 1, 300)] };
    const result = run(reversed);
    expect(result.firstWin).toBe(-1);
    expect(terrainFailure(reversed, result.live)?.code).toBe('gate-order');
  });

  it('leaves blueprint previews without a settled hole', () => {
    expect(evaluateLevelGoals(base, [{ ...ball, y: 418 }])).toBe(false);
  });
});
