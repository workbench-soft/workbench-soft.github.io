import { describe, expect, it } from 'vitest';
import { defaultAdvancedCorrection } from '../engine/color-correction-recipe';
import { renderColorCorrection } from '../engine/color-correction-raster';
import { autoPanelCorrection, renderPanelPreview, snapshotCorrectionPreview } from './color-correction-panel-model';
import { insertCurvePoint, editCurvePoint } from './color-correction-curve-edit';

function fixture() {
  const pixels = new Uint8ClampedArray(256 * 4);
  for (let i = 0; i < 256; i++) {
    const shade = 25 + Math.round((155 * i) / 255);
    pixels.set([shade, shade, shade, 255], i * 4);
  }
  return { pixels, width: 256, height: 1 };
}

describe('P25 panel draft model', () => {
  it('uses the bounded actual target and keeps immutable source pixels', () => {
    const source = fixture();
    const snapshot = snapshotCorrectionPreview(source);
    source.pixels.fill(0);
    expect(snapshot.pixels[0]).toBe(25);
    expect(() =>
      snapshotCorrectionPreview({ ...source, width: 513, height: 513, pixels: new Uint8ClampedArray(513 * 513 * 4) }),
    ).toThrow();
  });

  it('updates ordinary manual controls, reports immediately previous values and preserves locks', () => {
    const source = snapshotCorrectionPreview(fixture());
    const initial = defaultAdvancedCorrection();
    initial.values.exposure = -0.5;
    initial.values.shadows = 10;
    initial.advanced.levels.gamma = 1.5;
    const result = autoPanelCorrection(source, initial, new Set(['shadows']));
    expect(result.proposed.values.exposure).toBeGreaterThan(0);
    expect(result.proposed.values.shadows).toBe(10);
    expect(result.proposed.advanced).toEqual(initial.advanced);
    expect(result.changes).toContainEqual({
      kind: 'number',
      key: 'exposure',
      from: -0.5,
      to: result.proposed.values.exposure,
      delta: result.proposed.values.exposure + 0.5,
    });
    expect(renderPanelPreview(source, result.proposed)).toEqual(renderColorCorrection(source.pixels, result.proposed));
    expect(initial.values.exposure).toBe(-0.5);
  });

  it('adds an interpolated curve point and rejects invalid point ordering without changing the old curve', () => {
    const points = defaultAdvancedCorrection().advanced.curves.master;
    const added = insertCurvePoint(points);
    expect(added[1]).toEqual({ x: 0.5, y: 0.5 });
    expect(editCurvePoint(added, 1, 'x', 1)).toEqual(added);
    expect(editCurvePoint(added, 1, 'y', 0.8)[1].y).toBe(0.8);
    expect(added[1].y).toBe(0.5);
  });
});
