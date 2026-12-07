import { describe, expect, it } from 'vitest';
import { calculateColorScopes } from '../engine/color-correction-scopes';
import { defaultAdvancedCorrection } from '../engine/color-correction-recipe';
import { renderColorCorrection } from '../engine/color-correction-raster';
import { calculateScopePreview, type ScopeView, type ScopeWork } from './color-correction-scope-job';
import { createLatestScopeQueue } from './color-correction-scope-queue';
import { scopeFraction, scopePercentiles } from './color-correction-scope-metrics';
import { previewPoint } from './color-correction-picker-point';
import { scopeCopy, scopeLocales } from './color-correction-scope-copy';

describe('P25 scope preview', () => {
  it('measures the exact renderer output and the unadjusted preview when disabled', () => {
    const source = { pixels: Uint8ClampedArray.from([140, 130, 120, 255, 255, 255, 255, 0]), width: 2, height: 1 };
    const settings = defaultAdvancedCorrection();
    settings.values.exposure = 1;
    const corrected = renderColorCorrection(source.pixels, settings);
    expect(calculateScopePreview(source, { settings, enabled: true })).toEqual(
      calculateColorScopes({ ...source, pixels: corrected }),
    );
    expect(calculateScopePreview(source, { settings, enabled: false })).toEqual(calculateColorScopes(source));
    expect(scopePercentiles(calculateColorScopes(source).histograms.red)).toEqual([140, 140, 140]);
    expect(scopeFraction(1, 4)).toBe(0.25);
    expect(scopeFraction(0, 0)).toBe(0);
  });
});

describe('P25 scope request coalescing', () => {
  it('drops superseded, duplicate and post-disposal replies', () => {
    const dispatched: ScopeWork[] = [];
    const delivered: ScopeView[] = [];
    const queue = createLatestScopeQueue(
      (work) => dispatched.push(work),
      (view) => delivered.push(view),
    );
    const settings = defaultAdvancedCorrection();
    const a = { settings, enabled: false };
    const b = { settings, enabled: true };
    const c = { settings: defaultAdvancedCorrection(), enabled: true };
    queue.request(a);
    queue.request(b);
    queue.request(c);
    expect(dispatched.map((work) => work.view)).toEqual([a]);
    queue.receive({ id: dispatched[0].id, result: null });
    expect(dispatched.map((work) => work.view)).toEqual([a, c]);
    expect(delivered).toEqual([]);
    queue.receive({ id: dispatched[0].id, result: null });
    queue.receive({ id: dispatched[1].id, result: null });
    expect(delivered).toEqual([c]);
    queue.request(b);
    queue.dispose();
    queue.receive({ id: dispatched[2].id, result: null });
    queue.request(a);
    expect(dispatched).toHaveLength(3);
    expect(delivered).toEqual([c]);
  });
});

describe('P25 white-balance pointer coordinates', () => {
  it('maps CSS-scaled coordinates to source pixels and rejects out-of-bounds clicks', () => {
    const rect = { left: 10, top: 20, width: 200, height: 100 };
    expect(previewPoint(rect, 100, 50, 110, 70)).toEqual({ x: 50, y: 25 });
    expect(previewPoint(rect, 100, 50, 209.99, 119.99)).toEqual({ x: 99, y: 49 });
    expect(previewPoint(rect, 100, 50, 210, 70)).toBeNull();
    expect(previewPoint({ ...rect, width: 0 }, 100, 50, 10, 20)).toBeNull();
  });
});

describe('P25 scope and picker localization', () => {
  it('has complete strings in all nine supported languages', () => {
    expect(Object.keys(scopeLocales)).toHaveLength(9);
    for (const labels of Object.values(scopeLocales)) {
      expect(Object.keys(labels)).toEqual(Object.keys(scopeLocales.en));
      expect(Object.values(labels).every((label) => label.trim().length > 0)).toBe(true);
    }
    expect(scopeCopy('ru-RU')).toBe(scopeLocales.ru);
    expect(scopeCopy('no-NO')).toBe(scopeLocales.nb);
    expect(scopeCopy('xx')).toBe(scopeLocales.en);
  });
});
