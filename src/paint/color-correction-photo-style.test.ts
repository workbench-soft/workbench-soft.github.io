import { expect, it } from 'vitest';
import { defaultAdvancedCorrection, upgradeCorrection } from './engine/color-correction-recipe';
import { renderCorrectionRecordTile } from './engine/color-correction-stack-render';
import { paddedRegion, photoMargin } from './engine/color-correction-photo-region';
import { autoPanelCorrection, renderPanelPreview } from './ui/color-correction-panel-model';

const width = 32,
  height = 32;
const pixels = new Uint8ClampedArray(width * height * 4);
for (let p = 0; p < width * height; p++) {
  const v = 40 + ((p * 113) % 135);
  pixels.set([v - 10, v, v + 30, 255], p * 4);
}
const source = { width, height, pixels };
const current = defaultAdvancedCorrection();
current.values.saturation = 11;
const choose = (mode: number) => autoPanelCorrection(source, current, new Set(['saturation']), mode).proposed;

it('compares reproducible styles on a textured landscape while retaining locks', () => {
  const outputs = new Set<string>();
  for (const mode of [0, 1, 2, 3, 4]) {
    const proposed = choose(mode);
    expect(proposed.advanced.photo).toMatchObject({ mode, scene: 2 });
    expect(proposed.values.saturation).toBe(11);
    expect(choose(mode)).toEqual(proposed);
    expect(upgradeCorrection(JSON.parse(JSON.stringify(proposed)))).toEqual(proposed);
    outputs.add(renderPanelPreview(source, proposed).join());
  }
  expect(outputs.size).toBe(5);
});

it('moves the saturation control in either direction for photos', () => {
  const adjust = (scale: number) => {
    const input = pixels.slice();
    for (let i = 0; i < input.length; i += 4) {
      input[i] = input[i + 1] - scale;
      input[i + 2] = input[i + 1] + scale;
    }
    return autoPanelCorrection({ ...source, pixels: input }, defaultAdvancedCorrection(), new Set(), 1).proposed.values
      .saturation;
  };
  expect(adjust(10)).toBeGreaterThan(0);
  expect(adjust(70)).toBeLessThan(0);
});

it('supports zero through double strength and rejects malformed styles', () => {
  const recipe = choose(1);
  const draw = (strength: number) => renderPanelPreview(source, { ...recipe, strength });
  expect(draw(0)).toEqual(pixels);
  expect(draw(200)).not.toEqual(draw(100));
  expect(() => draw(201)).toThrow();
  for (const mode of [-1, 0.5, 5, NaN]) {
    recipe.advanced.photo = { scene: 0, amount: 1, mode };
    expect(() => upgradeCorrection(recipe)).toThrow();
  }
});

it('does not sample hidden or unselected neighbors', () => {
  const mask = new Uint8Array(width * height).fill(255);
  mask[300] = 0;
  const a = pixels.slice();
  a[301 * 4 + 3] = 0;
  const b = a.slice();
  for (const p of [300, 301]) b.fill(255, p * 4, p * 4 + 3);
  const recipe = choose(4);
  const draw = (pixels: Uint8ClampedArray) => renderPanelPreview({ ...source, pixels, mask }, recipe);
  const result = draw(b);
  expect(result.slice(1200, 1208)).toEqual(b.slice(1200, 1208));
  result.set(a.slice(1200, 1208), 1200);
  expect(result).toEqual(draw(a));
});

it('matches whole-image rendering across the seam of two stacked filters', () => {
  const records = [1, 4].map((mode) => ({ id: String(mode), enabled: true, recipe: choose(mode) }));
  const full = renderCorrectionRecordTile(pixels, records, { x: 0, y: 0, w: width, h: height });
  const stride = width * 4;
  const area = paddedRegion({ x: 0, y: 16, w: width, h: 4 }, source, photoMargin(records));
  const tile = renderCorrectionRecordTile(pixels.slice(area.y * stride, (area.y + area.h) * stride), records, area);
  expect(tile.slice((16 - area.y) * stride, (20 - area.y) * stride)).toEqual(full.slice(16 * stride, 20 * stride));
});

it('balances backlit daylight and keeps night dark', () => {
  const sample = (sky: number) => {
    const input = pixels.slice();
    for (let i = 0; i < input.length; i += 4) {
      const n = (i * 13) % 55;
      const v = i < input.length / 5 ? sky + n : 25 + n;
      input.set([v + 4, v, v - 9], i);
    }
    return autoPanelCorrection({ ...source, pixels: input }, defaultAdvancedCorrection(), new Set(), 1).proposed;
  };
  const day = sample(193);
  expect(day.advanced.photo?.scene).toBe(0);
  expect(day.values.highlights).toBeLessThan(0);
  expect(day.values.shadows).toBeGreaterThan(0);
  expect(Object.values(day.values).filter(Boolean).length).toBeGreaterThanOrEqual(7);
  expect(sample(78).advanced.photo?.scene).toBe(4);
});
