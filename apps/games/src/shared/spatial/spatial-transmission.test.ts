import { beforeAll, describe, expect, it } from 'vitest';
import { applyEdit } from '../machine-commands.ts';
import { beginEventTick, physicsCombinedEpisodeTrace } from '../machine-physics-events.ts';
import { mechanicalRunIssue } from '../machine-run-validation.ts';
import { bodies, type Blueprint, type Body, type Kind, type Part } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { positionHash, restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { spatialSimulation, stepSpatial } from './spatial-world.ts';
beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});
const part = (id: string, kind: Kind, z: number): Part => ({
  id,
  kind,
  x: 400,
  y: 400,
  z,
  a: 0,
  q: [0, Math.SQRT1_2, 0, Math.SQRT1_2],
});
const connect = (design: Blueprint, from: string, to: string) =>
  applyEdit(design, -1, { t: 'link', from, to }, () => from + '-' + to);

function advance(live: Body[], design: Blueprint, ticks: number) {
  for (let i = 0; i < ticks; i++) {
    beginEventTick(live);
    stepSpatial(live, design.links);
  }
  const { entries } = spatialSimulation(live);
  return Object.fromEntries(entries.map(({ model, body }) => [model.id, body.angvel().x]));
}

describe('spatial transmission couplings', () => {
  it.each([
    ['gearDrive', 'gearLarge', 80, 'gear', -2 / 3],
    ['pulleyDrive', 'pulleyLarge', 140, 'belt', 2 / 3],
  ] as const)(
    'places %s connections in depth and transfers the expected speed ratio',
    (drive, load, span, type, ratio) => {
      const design: Blueprint = {
        space: 'spatial',
        parts: [part('drive', drive, 0), part('load', load, span)],
        links: [],
      };
      expect(connect(design, 'drive', 'load')).toBe(true);
      expect(design.links[0]).toMatchObject({ type, length: span });
      expect(mechanicalRunIssue(design, -1)).toBeUndefined();
      expect(spatialDesignIssue(design)).toBeUndefined();
      const speed = advance(bodies(design), design, 120);
      expect(Math.abs(speed.drive)).toBeGreaterThan(0.5);
      expect(speed.load / speed.drive).toBeCloseTo(ratio, 4);
    },
  );

  it('projects a chain under load and resumes copied snapshots with the same poses', () => {
    const parts = [part('drive', 'gearDrive', 0), part('middle', 'gearLarge', 80), part('load', 'gearSmall', 152)];
    const design: Blueprint = { space: 'spatial', parts, links: [] };
    expect(connect(design, 'drive', 'middle')).toBe(true);
    expect(connect(design, 'middle', 'load')).toBe(true);
    const live = bodies(design);
    const speed = advance(live, design, 50);
    expect(speed.middle / speed.drive).toBeCloseTo(-2 / 3, 4);
    expect(speed.load / speed.drive).toBeCloseTo(4 / 3, 4);
    expect(physicsCombinedEpisodeTrace(live, true).events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ type: 'transmission-load', sourceId: 'drive', targetId: 'middle' }),
        expect.objectContaining({ type: 'transmission-power', sourceId: 'middle', targetId: 'load' }),
      ]),
    );
    const saved = takeSpatialSnapshot(live);
    const reversed = { ...design, parts: parts.toReversed(), links: design.links.toReversed() };
    const restored = bodies(reversed);
    restoreSpatialSnapshot(restored, saved.slice(), reversed.links);
    advance(live, design, 100);
    advance(restored, reversed, 100);
    expect(positionHash(restored)).toBe(positionHash(live));
  });

  it('rejects incompatible axes and off-plane saved links', () => {
    const first = part('a', 'gearDrive', 0);
    const second = part('b', 'gearLarge', 80);
    const sideways: Blueprint = {
      space: 'spatial',
      parts: [first, { ...second, q: [0, 0, 0, 1] }],
      links: [],
    };
    expect(connect(sideways, 'a', 'b')).toBe(false);
    const offPlane: Blueprint = {
      space: 'spatial',
      parts: [first, { ...second, x: second.x + 4 }],
      links: [{ id: 'bad', from: 'a', to: 'b', length: 80, type: 'gear' }],
    };
    expect(mechanicalRunIssue(offPlane, -1)).toBeDefined();
    expect(spatialDesignIssue(offPlane)).toEqual({ link: 'bad', reason: 'link' });
  });
});
