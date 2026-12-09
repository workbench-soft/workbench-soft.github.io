import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { part } from './machine-puzzle-builder.ts';
import { geometryError } from './machine-geometry-validation.ts';
import { PARTS } from './machine-catalog.ts';

function launch(kind: 'springCatapult' | 'longCatapult', wired = true, ticks = 150) {
  const tip = 480 + PARTS[kind].w / 2 - 14;
  const design: Blueprint = {
    parts: [
      part('weight', 'weight', 180, 100),
      part('trigger', 'pressureSwitch', 180, 180),
      part('arm', kind, 480, 380),
      part('ball', 'ball', tip, 351),
    ],
    links: [],
  };
  if (wired) design.links.push({ id: 'w', from: 'trigger', to: 'arm', length: 0, type: 'wire' });
  const live = bodies(design);
  let apex = Infinity;
  for (let tick = 0; tick < ticks; tick++) {
    step(live, design.links);
    apex = Math.min(apex, live[3].y);
  }
  return { arm: live[2], ball: live[3], apex };
}

describe('W03 spring catapults', () => {
  it('stay level and hold the ball until a HIGH release signal', () => {
    const { arm, ball, apex } = launch('springCatapult', false);
    expect(arm.a).toBe(0);
    expect(ball.y).toBeCloseTo(351, 0);
    expect(apex).toBeGreaterThan(349);
  });

  it('swing to their stop on release and throw the ball back over the pivot', () => {
    for (const kind of ['springCatapult', 'longCatapult'] as const) {
      const { arm, ball, apex } = launch(kind);
      expect(arm.a).toBeCloseTo(PARTS[kind].pivotTravel!.min, 1);
      expect(apex).toBeLessThan(300);
      expect(ball.x).toBeLessThan(480);
    }
  });

  it('gives the long arm a measurably higher throw', () => {
    expect(launch('longCatapult').apex).toBeLessThan(launch('springCatapult').apex - 60);
  });

  it('rearms on reset: a fresh run starts level and static', () => {
    launch('springCatapult');
    const { arm } = launch('springCatapult', true, 20);
    expect(arm.a).toBe(0);
  });

  it('validates spring and travel limits', () => {
    expect(geometryError(PARTS.springCatapult)).toBeUndefined();
    expect(geometryError(PARTS.longCatapult)).toBeUndefined();
    const spec = PARTS.springCatapult;
    expect(geometryError({ ...spec, catapult: { torque: 0, speed: 9 } })).toBe('catapult spring');
    expect(geometryError({ ...spec, catapult: { torque: 60, speed: 99 } })).toBe('catapult spring');
    expect(geometryError({ ...spec, pivotTravel: { min: -1, max: 0.5 } })).toBe('catapult travel');
    expect(geometryError({ ...spec, releaseLatch: undefined })).toBe('catapult travel');
  });
});
