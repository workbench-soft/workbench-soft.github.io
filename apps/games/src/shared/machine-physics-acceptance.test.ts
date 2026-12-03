import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Kind } from './machine.ts';
import { step } from './machine-physics.ts';
import { physicalSpecError } from './machine-physical-parameters.ts';
import { PARTS } from './machine.ts';
import { physicsEventTrace } from './machine-physics-events.ts';

function fall(kind: Kind, floor: Kind) {
  return bodies({
    parts: [
      { id: 'payload', kind, x: 400, y: 100, a: 0 },
      { id: 'floor', kind: floor, x: 400, y: 300, a: 0 },
    ],
    links: [],
  });
}

describe('W02 M02 numerical acceptance', () => {
  it('uses fixed-step gravity with finite positions and expected free fall', () => {
    const live = bodies({ parts: [{ id: 'ball', kind: 'ball', x: 400, y: 100, a: 0 }], links: [] });
    for (let tick = 0; tick < 30; tick++) step(live, []);
    expect(live[0].y).toBeGreaterThan(165);
    expect(live[0].y).toBeLessThan(180);
    expect(live[0].vy).toBeGreaterThan(270);
    expect(live[0].vy).toBeLessThan(285);
    expect(live[0].x).toBeCloseTo(400);
  });

  it('rejects zero and nonfinite density and distinguishes rebound materials', () => {
    for (const density of [0, -1, NaN, Infinity]) {
      expect(physicalSpecError({ ...PARTS.ball, density })).toBe('density');
    }
    const rubber = fall('rubber', 'trampoline');
    const steel = fall('steel', 'cushion');
    let rubberBounce = 0;
    let steelBounce = 0;
    for (let tick = 0; tick < 90; tick++) {
      step(rubber, []);
      step(steel, []);
      rubberBounce = Math.max(rubberBounce, -rubber[0].vy);
      steelBounce = Math.max(steelBounce, -steel[0].vy);
    }
    expect(rubberBounce).toBeGreaterThan(200);
    expect(rubberBounce).toBeGreaterThan(steelBounce + 100);
  });

  it('prevents a fast small projectile from tunneling through a thin wall', () => {
    const design: Blueprint = {
      parts: [
        { id: 'projectile', kind: 'marble', x: 340, y: 300, a: 0 },
        { id: 'wall', kind: 'wall', x: 400, y: 300, a: 0 },
      ],
      links: [],
    };
    const live = bodies(design);
    live[0].vx = 4000;
    for (let tick = 0; tick < 3; tick++) step(live, []);
    expect(live[0].x).toBeLessThan(390);
    expect(physicsEventTrace(live).events).toContainEqual(
      expect.objectContaining({ type: 'contact', sourceId: 'wall', targetId: 'projectile' }),
    );
    expect(Number.isFinite(live[0].vx)).toBe(true);
  });
});
