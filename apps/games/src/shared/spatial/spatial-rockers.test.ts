import { beforeAll, describe, expect, it } from 'vitest';
import { applyEdit } from '../machine-commands.ts';
import { PPM } from '../machine-physics-bodies.ts';
import { hasSignal, wasSignalActive } from '../machine-signal-graph.ts';
import { bodies, PARTS, type Body, type Link } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { rockerFixture } from './spatial-rocker-fixture.ts';
import { restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { spatialSimulation, stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

function advance(live: Body[], links: Link[], ticks: number, untilHigh = false) {
  const trace = [];
  for (let tick = 0; tick < ticks; tick++) {
    stepSpatial(live, links);
    const sensor = hasSignal(live, 'panel');
    trace.push({ sensor, wheel: hasSignal(live, 'wheel'), spin: live.find(({ id }) => id === 'wheel')!.spin });
    if (sensor && untilHigh) break;
  }
  return trace;
}

describe('spatial rocker switches', () => {
  it.each(['impactPanel', 'rockerSwitch'] as const)(
    'powers a wire from the tilted %s and clears it when the weight falls away',
    (kind) => {
      const design = rockerFixture(kind);
      expect(spatialDesignIssue(design)).toBeUndefined();
      design.links = [];
      expect(applyEdit(design, -1, { t: 'link', from: 'panel', to: 'wheel' }, () => 'output')).toBe(true);
      const live = bodies(design);
      const panel = spatialSimulation(live, design.links).entries.find(({ model }) => model.id === 'panel')!;
      expect(panel.body.localCom().x * PPM).toBeCloseTo(PARTS[kind].massOffsetX!, 5);
      expect(panel.pivot?.limitsMin()).toBeCloseTo(PARTS[kind].pivotTravel!.min);
      expect(panel.pivot?.limitsMax()).toBeCloseTo(PARTS[kind].pivotTravel!.max);
      const prefix = advance(live, design.links, 100, true);
      expect(prefix[0]).toEqual({ sensor: false, wheel: false, spin: 0 });
      expect(prefix.at(-1)).toMatchObject({ sensor: true, wheel: true });
      expect(prefix.length).toBeGreaterThan(15);

      const checkpoint = takeSpatialSnapshot(live);
      const reordered = { ...design, parts: design.parts.toReversed() };
      const restored = bodies(reordered);
      restoreSpatialSnapshot(restored, checkpoint.slice(), design.links);
      expect(hasSignal(restored, 'panel')).toBe(true);
      const trace = advance(live, design.links, 200);
      expect(trace).toEqual(advance(restored, design.links, 200));
      expect(trace.some(({ spin }) => Math.abs(spin) > 1)).toBe(true);
      expect(trace.at(-1)).toEqual({ sensor: false, wheel: false, spin: 0 });
      expect(takeSpatialSnapshot(restored)).toEqual(takeSpatialSnapshot(live));
    },
  );

  it.each(['impactPanel', 'rockerSwitch'] as const)('ignores a weight behind %s in the same projection', (kind) => {
    const design = rockerFixture(kind, true);
    const live = bodies(design);
    expect(advance(live, design.links, 180).every(({ sensor, wheel }) => !sensor && !wheel)).toBe(true);
    expect(wasSignalActive(live, 'panel')).toBe(false);
    expect(live.find(({ id }) => id === 'weight')!.y).toBeGreaterThan(300);
  });
});
