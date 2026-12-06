import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Kind } from './machine.ts';
import { step } from './machine-physics.ts';
import { part } from './machine-puzzle-builder.ts';
import { physicsEventTrace } from './machine-physics-events.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';

function simulate(design: Blueprint, ticks = 180) {
  const live = bodies(design);
  for (let tick = 0; tick < ticks; tick++) step(live, design.links);
  return live;
}

function suspended(kind: Kind): Blueprint {
  return {
    parts: [part('balloon', 'balloon', 480, 230), part('load', kind, 480, 300)],
    links: [{ id: 'suspension', from: 'balloon', to: 'load', length: 70 }],
  };
}

describe('W04 buoyant balloon', () => {
  it('rises at a bounded terminal speed and resets deterministically', () => {
    const design = { parts: [part('balloon', 'balloon', 400, 500)], links: [] };
    const live = simulate(design, 600);
    expect(live[0].x).toBeCloseTo(400);
    expect(live[0].y).toBeLessThan(0);
    expect(live[0].vy).toBeGreaterThan(-135);
    expect(live[0].vy).toBeLessThan(-125);
    expect(simulate(design, 600)).toEqual(live);
  });

  it('lifts a light suspended load but cannot lift a heavy load', () => {
    expect(simulate(suspended('cork'))[1].y).toBeLessThan(150);
    expect(simulate(suspended('weight'))[1].y).toBeGreaterThan(350);
    const detached = suspended('cork');
    detached.links = [];
    expect(simulate(detached)[1].y).toBeGreaterThan(350);
  });

  it('round-trips the connected design without accepting a client supplied lifting force', () => {
    const design = suspended('cork');
    const input = JSON.parse(JSON.stringify(design));
    input.parts[0].buoyancy = { lift: 100000, drag: 0, maxForce: Infinity };
    const decoded = decodeBlueprintRecord({ schemaVersion: 1, design: input })!;
    expect(decoded.design).toEqual(design);
    expect(simulate(decoded.design)).toEqual(simulate(design));
  });

  it('collides with a ceiling and cannot pass through it', () => {
    const live = simulate(
      {
        parts: [part('balloon', 'balloon', 400, 350), part('ceiling', 'longBeam', 400, 200)],
        links: [],
      },
      300,
    );
    expect(live[0].y).toBeGreaterThan(236);
    expect(live[0].y).toBeLessThan(240);
    expect(Math.abs(live[0].vy)).toBeLessThan(1);
    expect(physicsEventTrace(live).events).toContainEqual(
      expect.objectContaining({
        type: 'contact',
        sourceId: 'ceiling',
        targetId: 'balloon',
      }),
    );
  });

  it('is deflected by airflow while retaining its own buoyancy', () => {
    const live = simulate(
      {
        parts: [part('balloon', 'balloon', 400, 300), part('fan', 'narrowFan', 300, 280)],
        links: [],
      },
      60,
    );
    expect(live[0].x).toBeGreaterThan(500);
    expect(live[0].y).toBeLessThan(260);
    expect(physicsEventTrace(live).events).toContainEqual(
      expect.objectContaining({
        type: 'field',
        sourceId: 'fan',
        targetId: 'balloon',
      }),
    );
  });
});
