import { describe, expect, it } from 'vitest';
import { applyEdit } from './machine-commands.ts';
import { bodies, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { part } from './machine-puzzle-builder.ts';
import { makeRope } from './machine-rope-rules.ts';
import { springRestLength } from './machine-spring-rules.ts';

describe('W03 cable variants', () => {
  it('conserves the total strand length at both new lifting ratios', () => {
    for (const [kind, ratio] of [
      ['ratioLift', 2],
      ['tripleLift', 3],
    ] as const) {
      const design: Blueprint = {
        parts: [part('hoist', kind, 480, 100), part('weight', 'weight', 432, 275), part('ball', 'ball', 528, 275)],
        links: [],
      };
      expect(applyEdit(design, -1, { t: 'link', from: 'hoist', to: 'weight' }, () => 'left')).toBe(true);
      expect(applyEdit(design, -1, { t: 'link', from: 'hoist', to: 'ball' }, () => 'right')).toBe(true);
      const live = bodies(design);
      for (let tick = 0; tick < 50; tick++) step(live, design.links);
      expect(live[1].y).toBeGreaterThan(290);
      expect(live[2].y).toBeLessThan(270);
      expect((live[1].y - 275) / (275 - live[2].y)).toBeCloseTo(ratio, 2);
    }
  });

  it('records a capped slack length and uses the saved length on restoration', () => {
    const load = part('load', 'ball', 480, 490);
    const anchor = part('anchor', 'longSlackAnchor', 480, 100);
    expect(makeRope(anchor, load, [], 1, 'link')?.length).toBe(480);
    expect(makeRope(anchor, load, [], 1, 'link', 430)?.length).toBe(430);
    expect(makeRope(anchor, load, [], 1, 'link', 380)).toBeUndefined();
  });

  it('uses opposite signed rest length offsets while keeping legacy springs unchanged', () => {
    const load = part('load', 'ball', 400, 300);
    expect(springRestLength(part('s', 'launchSpring', 400, 200), load, 100)).toBe(164);
    expect(springRestLength(part('s', 'retractSpring', 400, 200), load, 100)).toBe(36);
    expect(springRestLength(part('s', 'softSpring', 400, 200), load, 100)).toBe(100);
  });
});
