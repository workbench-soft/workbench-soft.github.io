import { beforeAll, describe, expect, it } from 'vitest';
import { hasState } from '../machine-part-state.ts';
import { applySwitchEvent } from '../machine-run-switch-events.ts';
import { hasSignal } from '../machine-signal-graph.ts';
import { bindLevelTerrain } from '../machine-terrain-physics.ts';
import { bodies, type Blueprint, type Body, type Part } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const eye: Part = { id: 'eye', kind: 'lightSensor', x: 300, y: 300, z: 50, a: 0 };
const laser: Part = { id: 'laser', kind: 'laser', x: 100, y: 300, z: 50, a: 0 };
const fixture = (receiver = eye, source = laser): Blueprint => ({
  space: 'spatial',
  parts: [
    { id: 'power', kind: 'manualSwitch', x: 40, y: 200, z: 50, a: 0, switchOn: true },
    source,
    receiver,
    { id: 'invert', kind: 'notGate', x: 500, y: 200, z: 50, a: 0 },
  ],
  links: [
    { id: 'source', from: 'power', to: source.id, type: 'wire', length: 0 },
    { id: 'output', from: receiver.id, to: 'invert', type: 'wire', length: 0 },
  ],
});

function advance(live: Body[], design: Blueprint, ticks: number) {
  for (let i = 0; i < ticks; i++) stepSpatial(live, design.links);
}

describe('spatial optical signals', () => {
  it.each(['lightSensor', 'solarPanel'] as const)('reads %s on the following graph tick', (kind) => {
    const design = fixture({ ...eye, kind });
    expect(spatialDesignIssue(design)).toBeUndefined();
    const live = bodies(design);
    advance(live, design, 4);
    expect(hasSignal(live, 'eye')).toBe(true);
    expect(hasSignal(live, 'invert')).toBe(false);
    expect(hasState(live, 'eye', 'on')).toBe(true);
    applySwitchEvent(live, { tick: 4, partId: 'power', on: false });
    advance(live, design, 1);
    expect(hasSignal(live, 'eye')).toBe(false);
    expect(hasSignal(live, 'invert')).toBe(false);
    advance(live, design, 1);
    expect(hasSignal(live, 'invert')).toBe(true);
    expect(hasState(live, 'eye', 'on')).toBe(false);
  });

  it('rejects a depth miss and a beam stopped by a terrain wall', () => {
    const missed = fixture({ ...eye, z: 0 });
    const a = bodies(missed);
    advance(a, missed, 4);
    expect(hasSignal(a, 'eye')).toBe(false);

    const design = fixture();
    const b = bodies(design);
    bindLevelTerrain(b, {
      title: 'Optical barrier',
      description: 'An opaque wall between the source and detector.',
      budget: 0,
      parts: [],
      goals: [],
      terrain: [{ id: 'wall', shape: 'box', x: 200, y: 300, size: { w: 20, h: 40, d: 40 }, z: 50, material: 'stone' }],
    });
    advance(b, design, 4);
    expect(hasSignal(b, 'laser')).toBe(true);
    expect(hasSignal(b, 'eye')).toBe(false);
  });

  it('receives a beam reflected into depth and restores the indicator', () => {
    const half = Math.PI / 8;
    const design = fixture(
      { ...eye, x: 300, y: 196, z: -120 },
      { id: 'sun', kind: 'sunWindow', x: 300, y: 60, z: 0, a: 0 },
    );
    const mirror: Part = { id: 'mirror', kind: 'mirror', x: 300, y: 200, z: 0, a: 0 };
    design.parts.push({ ...mirror, q: [Math.sin(half), 0, 0, Math.cos(half)] });
    design.links.shift();
    const live = bodies(design);
    advance(live, design, 4);
    expect(hasSignal(live, 'eye')).toBe(true);
    const restored = bodies(design);
    restoreSpatialSnapshot(restored, takeSpatialSnapshot(live), design.links);
    expect(hasState(restored, 'eye', 'on')).toBe(true);
    advance(restored, design, 3);
    expect(hasSignal(restored, 'invert')).toBe(false);
  });
});
