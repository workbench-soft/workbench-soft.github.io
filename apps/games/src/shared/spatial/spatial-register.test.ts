import { beforeAll, describe, expect, it } from 'vitest';
import { applySwitchEvent } from '../machine-run-switch-events.ts';
import { activeSignals, signalPath } from '../machine-signal-graph.ts';
import { bodies, type Blueprint, type Body, type Link } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { SIGNAL_EXTRA_BYTES } from './spatial-signal-snapshot.ts';
import { restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const wire = (id: string, from: string, to: string): Link => ({ id, from, to, type: 'wire', length: 0 });
const fixture: Blueprint = {
  space: 'spatial',
  parts: [
    { id: 'memory', kind: 'tickRegister', x: 100, y: 100, a: 0 },
    { id: 'invert', kind: 'notGate', x: 200, y: 100, a: 0 },
    { id: 'switch', kind: 'manualSwitch', x: 300, y: 100, a: 0, switchOn: true },
  ],
  links: [wire('sample', 'switch', 'memory'), wire('read', 'memory', 'invert')],
};

function step(items: Body[], links = fixture.links) {
  stepSpatial(items, links);
  return activeSignals(items).toSorted();
}

describe('spatial tick register', () => {
  it('emits last tick’s value and records its connected source', () => {
    expect(spatialDesignIssue(fixture)).toBeUndefined();
    const live = bodies(fixture);
    expect(step(live)).toEqual(['invert', 'switch']);
    applySwitchEvent(live, { tick: 1, partId: 'switch', on: false });
    expect(step(live)).toEqual(['memory']);
    expect(signalPath(live, live[0]).map(({ id }) => id)).toEqual(['switch']);
    expect(step(live)).toEqual(['invert']);
    expect(step(bodies(fixture), [fixture.links[1]])).toEqual(['invert', 'switch']);
    expect(step(bodies(fixture))).toEqual(['invert', 'switch']);
  });

  it('evaluates delayed NOT feedback in either input order', () => {
    const links = [wire('feedback', 'invert', 'memory'), fixture.links[1]];
    const live = bodies(fixture);
    const reverse = bodies({ ...fixture, parts: fixture.parts.toReversed() });
    for (let tick = 1; tick <= 8; tick++) {
      const expected = tick % 2 ? ['invert', 'switch'] : ['memory', 'switch'];
      expect(step(live, links)).toEqual(expected);
      expect(step(reverse, links.toReversed())).toEqual(expected);
    }
  });

  it('restores queued HIGH and LOW samples separately from the visible output', () => {
    const live = bodies(fixture);
    step(live);
    const high = takeSpatialSnapshot(live);
    applySwitchEvent(live, { tick: 1, partId: 'switch', on: false });
    expect(step(live)).toEqual(['memory']);
    const low = takeSpatialSnapshot(live);
    for (const [snapshot, next] of [
      [high, ['memory', 'switch']],
      [low, ['invert']],
    ] as const) {
      const copied = bodies(fixture);
      restoreSpatialSnapshot(copied, snapshot.slice(), fixture.links);
      restoreSpatialSnapshot(live, snapshot);
      expect(step(copied)).toEqual(next);
      expect(step(live)).toEqual(next);
    }
  });

  it('rejects an invalid register sample before replacing live state', () => {
    const live = bodies(fixture);
    step(live);
    const bytes = takeSpatialSnapshot(live);
    const sortedIds = fixture.parts.map(({ id }) => id).toSorted();
    bytes[3 + sortedIds.length + sortedIds.indexOf('memory') * SIGNAL_EXTRA_BYTES] = 2;
    expect(() => restoreSpatialSnapshot(live, bytes)).toThrow('Invalid spatial register snapshot');
    expect(step(live)).toEqual(['memory', 'switch']);
  });
});
