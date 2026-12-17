import { beforeAll, describe, expect, it } from 'vitest';
import { applyEdit } from '../machine-commands.ts';
import { mechanicalRunIssue } from '../machine-run-validation.ts';
import { hasSignal } from '../machine-signal-graph.ts';
import { bodies, type Blueprint, type Body } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { generatorFixture } from './spatial-generator-fixture.ts';
import { restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { spatialSimulation, stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

function advance(live: Body[], design: Blueprint, ticks: number) {
  const generator = spatialSimulation(live, design.links).entries.find(({ model }) => model.id === 'generator')!.body;
  return Array.from({ length: ticks }, () => {
    const previous = hasSignal(live, 'generator');
    stepSpatial(live, design.links);
    const high = hasSignal(live, 'generator');
    const output = hasSignal(live, 'wheel');
    expect(output).toBe(previous);
    return { speed: generator.angvel().x, high, output };
  });
}

describe('spatial belt generator', () => {
  it.each([-3, 3])('drives the tilted generator at %s rad/s and restores the exact coast-down', (drive) => {
    const design = generatorFixture(drive);
    const links = design.links.splice(0);
    for (const { from, to, id } of links) expect(applyEdit(design, -1, { t: 'link', from, to }, () => id)).toBe(true);
    expect(spatialDesignIssue(design)).toBeUndefined();
    expect(mechanicalRunIssue(design, -1)).toBeUndefined();
    const live = bodies(design);
    const up = advance(live, design, 120);
    expect(up[0]).toMatchObject({ high: false, output: false });
    expect(up.at(-1)).toMatchObject({ high: true, output: true });
    expect(Math.abs(up.at(-1)!.speed - drive)).toBeLessThan(0.1);

    const reversed = { ...design, parts: design.parts.toReversed(), links: design.links.toReversed() };
    const restored = bodies(reversed);
    restoreSpatialSnapshot(restored, takeSpatialSnapshot(live).slice(), reversed.links);
    expect(hasSignal(restored, 'generator')).toBe(true);
    for (const run of [live, restored]) run.find(({ id }) => id === 'switch')!.switchOn = false;
    const coast = advance(live, design, 360);
    expect(advance(restored, reversed, 360)).toEqual(coast);
    expect(coast[0].high).toBe(true);
    expect(coast.at(-1)).toMatchObject({ high: false, output: false });
    expect(Math.abs(coast.at(-1)!.speed)).toBeLessThan(0.2);
    expect(takeSpatialSnapshot(restored)).toEqual(takeSpatialSnapshot(live));
  });

  it('keeps LOW at slow speed and when low belt grip makes the loaded shaft slip', () => {
    const limited = generatorFixture();
    limited.parts.find(({ id }) => id === 'generator')!.clutchTorque = 0.5;
    for (const design of [generatorFixture(0.8), limited]) {
      const states = advance(bodies(design), design, 180);
      expect(states.every(({ high, output }) => !high && !output)).toBe(true);
      expect(states.at(-1)!.speed).toBeGreaterThan(0.5);
      expect(states.at(-1)!.speed).toBeLessThan(1.2);
    }
  });

  it('rejects a belt to the same projected position off the axle plane', () => {
    const design = generatorFixture();
    design.parts.find(({ id }) => id === 'generator')!.x += 16;
    expect(spatialDesignIssue(design)).toEqual({ link: 'belt', reason: 'link' });
    expect(mechanicalRunIssue(design, -1)).toBeDefined();
    expect(advance(bodies(design), design, 90).some(({ high }) => high)).toBe(false);
  });
});
