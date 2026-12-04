import { describe, expect, it } from 'vitest';
import { bodies, type Kind } from './machine.ts';
import { fieldForce, fieldProfile } from './machine-field-force.ts';
import { part } from './machine-puzzle-builder.ts';
import { step } from './machine-physics.ts';
import { physicsEventTrace } from './machine-physics-events.ts';
import { replayRun } from './machine-replay.ts';

const force = (kind: Kind, target: Kind, x: number, y = 0, mass = 1) =>
  fieldForce(fieldProfile(kind)!, target, x, y, 1, 0, { mass, speed: 0 });

describe('Magnetic repulsion', () => {
  it('pushes radially outward with bounded force and selective materials', () => {
    expect(force('steelRepeller', 'steel', 2)?.x).toBeCloseTo(50);
    expect(force('ironRepeller', 'weight', 3.5)?.x).toBeCloseTo(75);
    expect(force('steelRepeller', 'steel', 1.2, 1.6)).toEqual({ x: 30, y: 40 });
    expect(force('steelRepeller', 'steel', -2)?.x).toBeCloseTo(-50);
    expect(force('steelRepeller', 'steel', 2, 0, 10)?.x).toBeCloseTo(50);
    expect(force('steelRepeller', 'weight', 2)).toBeUndefined();
    expect(force('ironRepeller', 'steel', 2)).toBeUndefined();
    expect(force('ironRepeller', 'ball', 2)).toBeUndefined();
    expect(force('steelRepeller', 'steel', 4)).toBeUndefined();
    expect(force('ironRepeller', 'weight', 7)).toBeUndefined();
    expect(force('steelRepeller', 'steel', 0)).toBeUndefined();
    expect(force('steelRepeller', 'steel', 0.1)).toBeUndefined();
    expect(Math.abs(force('ironRepeller', 'weight', 0.2)?.x ?? 0)).toBeLessThan(150);
  });

  it.each([
    ['steelRepeller', 'steel'],
    ['ironRepeller', 'weight'],
  ] as const)('moves the actual payload away and restores its evidence on replay (%s)', (kind, target) => {
    const design = { parts: [part('field', kind, 200, 300), part('load', target, 300, 300)], links: [] };
    const live = bodies(design);
    for (let tick = 0; tick < 20; tick++) step(live, []);
    expect(live[1].x).toBeGreaterThan(320);
    expect(live[1].x).toBeLessThan(350);
    expect(live[1].vx).toBeGreaterThan(100);
    expect(live[1].vx).toBeLessThan(220);
    expect(physicsEventTrace(live).events).toContainEqual({
      type: 'field',
      sourceId: 'field',
      targetId: 'load',
      tick: 1,
    });
    const restored = replayRun(design, -1, 20);
    expect(restored).toEqual(live);
    expect(physicsEventTrace(restored)).toEqual(physicsEventTrace(live));
    expect(replayRun(design, -1, 20)).toEqual(restored);
    expect(physicsEventTrace(bodies(design)).events).toEqual([]);
  });

  it('cancels equal attraction and repulsion without disturbing legacy attraction', () => {
    const parts = [
      part('attract', 'steelMagnet', 200, 300),
      part('repel', 'steelRepeller', 200, 300),
      part('load', 'steel', 300, 300),
    ];
    const balanced = bodies({ parts, links: [] });
    step(balanced, []);
    expect(balanced[2].vx).toBeCloseTo(0, 12);
    const attraction = bodies({ parts: [parts[0], parts[2]], links: [] });
    step(attraction, []);
    expect(attraction[1].vx).toBeLessThan(-10);
    const repulsion = bodies({ parts: [parts[1], parts[2]], links: [] });
    step(repulsion, []);
    expect(repulsion[1].vx).toBeCloseTo(-attraction[1].vx, 12);
  });
});
