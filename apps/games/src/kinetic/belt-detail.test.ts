import { describe, expect, it } from 'vitest';
import { part } from '../shared/machine-puzzle-builder.ts';
import { shapedSpec } from '../shared/machine-part-shape.ts';
import { paintBeltRuns } from './belt-detail.ts';
import { mechanismDetail } from './mechanism-detail.ts';
import { partOutline } from './part-outline.ts';
import { graphics } from './reference-detail-test-context.ts';

describe('Canvas conveyor presentation', () => {
  it('uses the actual length and reversed direction on a mirrored stretched belt', () => {
    const { g, fake } = graphics();
    const p = { ...part('belt', 'conveyor', 0, 0), size: 600, flip: true };
    mechanismDetail(g, p, false);
    const starts = fake.moveTo.mock.calls;
    const tips = fake.lineTo.mock.calls;
    expect(starts).toHaveLength(60);
    expect(tips).toHaveLength(120);
    expect(tips[0]![0]).toBeLessThan(starts[0]![0]);
    expect(tips[2]![0]).toBeGreaterThan(starts[1]![0]);
    expect(starts[0]![0]).toBeLessThan(-270);
    expect(starts.at(-1)![0]).toBeGreaterThan(270);
    expect(fake.stroke).toHaveBeenCalledTimes(1);
  });

  it('keeps every arrow inside a shortened belt with symmetric coverage', () => {
    const { g, fake } = graphics();
    paintBeltRuns(g, 40, 24, 4);
    const starts = fake.moveTo.mock.calls;
    const tips = fake.lineTo.mock.calls;
    const points = [...starts, ...tips];
    expect(starts).toHaveLength(4);
    expect(points.every(([x, y]) => Math.abs(x) < 20 && Math.abs(y) < 12)).toBe(true);
    expect(tips[0]![0]).toBeGreaterThan(starts[0]![0]);
    expect(tips[2]![0]).toBeLessThan(starts[1]![0]);
    const xs = points.map(([x]) => x);
    expect(Math.min(...xs)).toBeCloseTo(-Math.max(...xs));
    expect(fake.stroke).toHaveBeenCalledTimes(1);
  });

  it('draws the actual rounded body while retaining the nominal rectangle for other parts', () => {
    const { g, fake } = graphics();
    const belt = shapedSpec({ kind: 'conveyor', size: 40 });
    partOutline(g, belt);
    expect(fake.roundRect).toHaveBeenCalledWith(-20, -12, 40, 24, 12);
    const rail = shapedSpec({ kind: 'rail', size: 40 });
    partOutline(g, rail);
    expect(fake.roundRect).toHaveBeenLastCalledWith(-20, -8, 40, 16, 3);
  });
});
