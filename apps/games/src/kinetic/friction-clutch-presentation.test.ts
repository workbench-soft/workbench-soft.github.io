import { describe, expect, it } from 'vitest';
import { PARTS, type Kind } from '../shared/machine.ts';
import { part } from '../shared/machine-puzzle-builder.ts';
import { mechanismContract } from '../shared/machine-catalog-contract.ts';
import { selectionDetails } from './selection-model.ts';
import { mechanismDetail } from './mechanism-detail.ts';
import { detailGeometry } from './gpu-part-detail.ts';

const variants = ['lightFrictionClutch', 'heavyFrictionClutch'] as const;

function drawing(kind: Kind) {
  const calls: unknown[][] = [];
  const context = new Proxy(
    {},
    {
      get:
        (_, method) =>
        (...values: unknown[]) =>
          calls.push([method, ...values]),
      set: () => true,
    },
  ) as CanvasRenderingContext2D;
  mechanismDetail(context, part('clutch', kind, 0, 0), false);
  return calls;
}

describe('W03 friction clutch presentation', () => {
  it.each(variants)('shows the effective shaft limit and supported ports for %s', (kind) => {
    const model = part('clutch', kind, 300, 300);
    const details = selectionDetails(model)!;
    expect(details.name).toBe(PARTS[kind].name);
    expect(details.size).toBe('64 × 64 px');
    expect(details.movement).toContain(PARTS[kind].clutchTorque + ' N m per belt at clutch shaft');
    expect(details.movement).toContain('HIGH engages, LOW releases');
    expect(selectionDetails({ ...model, clutchTorque: 1 })?.movement).toContain('1 N m per belt at clutch shaft');
    const contract = mechanismContract(kind);
    expect(contract.description).toContain('Excess load slips');
    expect(contract.description).toContain('disconnected');
    expect(contract.ports.map((port) => port.id)).toEqual(['signal-in', 'axle', 'spring']);
    expect(contract.render).toEqual({ icon: kind, model: kind });
  });

  it('draws friction pads in the shared icon/2D renderer, distinct from the legacy clutch', () => {
    const legacy = drawing('beltClutch');
    const light = drawing('lightFrictionClutch');
    const heavy = drawing('heavyFrictionClutch');
    expect(light).not.toEqual(legacy);
    expect(heavy).not.toEqual(light);
    for (const calls of [light, heavy]) {
      expect(calls.filter(([method]) => method === 'fillRect').length).toBeGreaterThan(4);
      const numbers = calls.flat().filter((value): value is number => typeof value === 'number');
      expect(numbers.every(Number.isFinite)).toBe(true);
    }
  });

  it('builds distinct finite GPU friction pads within each rotor footprint', () => {
    const counts: number[] = [];
    for (const kind of ['beltClutch', ...variants] as const) {
      const geometry = detailGeometry(kind)!;
      try {
        const positions = geometry.getAttribute('position');
        expect([...positions.array].every(Number.isFinite)).toBe(true);
        counts.push(positions.count);
        geometry.computeBoundingBox();
        expect(geometry.boundingBox!.max.x).toBeLessThanOrEqual(PARTS[kind].w / 2 + 1);
        expect(geometry.boundingBox!.min.x).toBeGreaterThanOrEqual(-PARTS[kind].w / 2 - 1);
      } finally {
        geometry.dispose();
      }
    }
    expect(counts[1]).toBeGreaterThan(counts[0]);
    expect(counts[2]).toBeGreaterThan(counts[1]);
  });
});
