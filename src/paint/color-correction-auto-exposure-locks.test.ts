import { describe, expect, it } from 'vitest';
import { proposeAutoCorrection } from './engine/color-correction-auto';
import { renderColorCorrection } from './engine/color-correction-raster';
import { defaultCorrection, type CorrectionKey } from './engine/color-correction-schema';
import { ramp } from './color-correction-reference-fixtures';

function scene(shade: number) {
  const source = new Uint8ClampedArray(257 * 4);
  source.set(ramp(25, 180));
  source.set([shade, shade, shade, 255], 1024);
  return source;
}

function lockedContrast() {
  const before = defaultCorrection();
  before.values.contrast = 50;
  return { before, locked: new Set<CorrectionKey>(['contrast']) };
}

describe('Paint positive Auto exposure with locked tonal controls', () => {
  it.each([
    { shade: 220, expected: 0.1, channel: 252 },
    { shade: 224, expected: 0, channel: 249 },
  ])('preserves a rare highlight at $shade with the displayed safe gain', ({ shade, expected, channel }) => {
    const source = scene(shade);
    const original = source.slice();
    const { before, locked } = lockedContrast();
    const unlocked = proposeAutoCorrection(source);
    expect(unlocked.proposed.values.exposure).toBe(0.2);
    const { proposed, reasons } = proposeAutoCorrection(source, before, locked);
    const baseline = { ...proposed, values: { ...proposed.values, exposure: 0 } };
    const unguarded = { ...baseline, values: { ...baseline.values, exposure: 0.2 } };
    expect(renderColorCorrection(source, baseline)[1024]).toBeLessThan(255);
    expect(renderColorCorrection(source, unguarded)[1024]).toBe(255);
    expect(renderColorCorrection(source, proposed)[1024]).toBe(channel);
    expect(proposed.values.exposure).toBe(expected);
    expect(proposed.values.contrast).toBe(50);
    expect(reasons).toContain('highlight-headroom');
    expect(reasons.includes('exposure')).toBe(expected > 0);
    expect(source).toEqual(original);
    const repeated = proposeAutoCorrection(source, before, locked);
    expect(repeated.proposed).toEqual(proposed);
    expect(repeated.reasons).toEqual(reasons);
  });

  it('ignores excluded and fully transparent highlights without changing their pixels', () => {
    const source = scene(224);
    const { before, locked } = lockedContrast();
    const mask = new Uint8Array(257).fill(255);
    mask[256] = 0;
    const selected = proposeAutoCorrection(source, before, locked, mask).proposed;
    expect(selected.values.exposure).toBe(0.2);
    expect(renderColorCorrection(source, selected, mask).slice(1024)).toEqual(source.slice(1024));
    source[1027] = 0;
    const transparent = proposeAutoCorrection(source, before, locked).proposed;
    expect(transparent).toEqual(selected);
    expect(renderColorCorrection(source, transparent).slice(1024)).toEqual(source.slice(1024));
  });
});
