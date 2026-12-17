import { beforeAll, describe, expect, it } from 'vitest';
import { applySwitchEvent } from '../machine-run-switch-events.ts';
import { bodies, type Blueprint, type Body, type Part } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { positionHash, restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const belt: Part = { id: 'm-belt', kind: 'conveyor', x: 400, y: 400, z: 60, a: 0 };
const ball: Part = { id: 'z-ball', kind: 'ball', x: 400, y: 365, z: 60, a: 0 };
const designFor = (surface = belt, cargo = ball): Blueprint => ({
  space: 'spatial',
  parts: [surface, cargo],
  links: [],
});

function step(live: Body[], design: Blueprint, ticks = 60) {
  for (let i = 0; i < ticks; i++) stepSpatial(live, design.links);
  return live.find(({ id }) => id === ball.id)!;
}

describe('spatial conveyor belts', () => {
  it.each([
    ['conveyor', false, 1],
    ['reverseBelt', false, -1],
    ['conveyor', true, -1],
    ['compactConveyor', false, 1],
  ] as const)('carries a ball on %s with flip %s', (kind, flip, direction) => {
    const design = designFor({ ...belt, kind, flip });
    expect(spatialDesignIssue(design)).toBeUndefined();
    const moved = step(bodies(design), design, 45);
    expect((moved.x - ball.x) * direction).toBeGreaterThan(8);
  });

  it('moves along a rotated depth axis and leaves a ball outside the contact alone', () => {
    const surface: Part = { ...belt, q: [0, Math.SQRT1_2, 0, Math.SQRT1_2] };
    const design = designFor(surface);
    const moved = step(bodies(design), design, 45);
    expect(moved.z).toBeLessThan(ball.z! - 8);
    expect(moved.x).toBeCloseTo(ball.x, 3);
    const out = designFor(surface, { ...ball, x: ball.x + 90 });
    const missed = step(bodies(out), out, 45);
    expect(missed.z).toBeCloseTo(ball.z!, 3);
    expect(missed.y).toBeGreaterThan(belt.y);
  });

  it('moves a crate through friction at its contact with the belt', () => {
    const design = designFor(belt, { ...ball, kind: 'crate', y: 340 });
    expect(step(bodies(design), design, 55).x).toBeGreaterThan(ball.x + 8);
  });

  it('only drives a wired conveyor while its signal is high', () => {
    const design = designFor({ ...belt, kind: 'switchedBelt' });
    design.parts.push({ id: 'switch', kind: 'manualSwitch', x: 100, y: 100, a: 0, switchOn: false });
    design.links.push({ id: 'power', type: 'wire', from: 'switch', to: belt.id, length: 0 });
    expect(spatialDesignIssue(design)).toBeUndefined();
    const live = bodies(design);
    const off = step(live, design, 30);
    expect(off.x).toBeCloseTo(ball.x, 3);
    applySwitchEvent(live, { tick: 30, partId: 'switch', on: true });
    expect(step(live, design, 40).x).toBeGreaterThan(ball.x + 8);
  });

  it('continues from a copied snapshot with the same poses regardless of part order', () => {
    const design = designFor();
    const live = bodies(design);
    step(live, design, 28);
    const snapshot = takeSpatialSnapshot(live);
    step(live, design, 32);
    const restored = bodies({ ...design, parts: design.parts.toReversed() });
    restoreSpatialSnapshot(restored, snapshot.slice());
    step(restored, design, 32);
    expect(positionHash(restored)).toBe(positionHash(live));
  });
});
