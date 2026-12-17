import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { applyRetouchRasterDab } from './retouch-raster-dab.js';
import { applySpotHealingDab, spotHealingContext } from './spot-healing.js';
import { applySmoothingDab } from './retouch-smoothing.js';
import { applyExposureDab } from './retouch-exposure.js';
import { testRaster } from './smudge-test-fixture.js';

const settings = { x: 30.5, y: 16.5, size: 10, feather: 0.4, strength: 0 };
const flat = () => testRaster(() => [100, 120, 140, 255]);

describe('Paint P26 zero-strength retouch session', () => {
  it('avoids every pixel read, selection read and write for inactive strengths', () => {
    const kinds = [
      (raster: ReturnType<typeof flat>, mask: ReturnType<typeof testRaster>, strength: number) => {
        const exposure = { ...settings, strength, ev: strength, tone: 'all' as const };
        return applyRetouchRasterDab(raster, exposure, 0, applyExposureDab, mask);
      },
      (raster: ReturnType<typeof flat>, mask: ReturnType<typeof testRaster>, strength: number) =>
        applyRetouchRasterDab(raster, { ...settings, strength }, 1, applySmoothingDab, mask),
      (raster: ReturnType<typeof flat>, mask: ReturnType<typeof testRaster>, strength: number) =>
        applyRetouchRasterDab(
          raster,
          { ...settings, strength },
          spotHealingContext(settings.size),
          applySpotHealingDab,
          mask,
        ),
    ];
    for (const invoke of kinds) {
      for (const strength of [0, -0.2, NaN]) {
        const raster = flat(),
          mask = testRaster(() => [0, 0, 0, 255]);
        const original = raster.data.slice();
        expect(invoke(raster, mask, strength)).toBeNull();
        expect(raster.maxRead).toBe(0);
        expect(mask.maxRead).toBe(0);
        expect(raster.writes).toBe(0);
        expect(raster.data).toEqual(original);
      }
    }
  });

  it('retains ordinary positive-strength exposure with its original source alpha', () => {
    const raster = flat();
    const dab = { ...settings, strength: 0.4, ev: 0.4, tone: 'all' as const };
    expect(applyRetouchRasterDab(raster, dab, 0, applyExposureDab)).not.toBeNull();
    expect(raster.maxRead).toBeGreaterThan(0);
    expect(raster.writes).toBe(1);
    expect(raster.at(30, 16)[0]).toBeGreaterThan(100);
    expect(raster.at(30, 16)[3]).toBe(255);
  });

  it('keeps the standalone no-op admission guard identical to the canonical source', () => {
    const base = new URL('./retouch-raster-dab.ts', import.meta.url);
    const published = new URL('../../../public/paint/modules/retouch-raster-dab.js', import.meta.url);
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (text: string) => ts.transpileModule(text, { compilerOptions }).outputText;
    expect(compile(readFileSync(published, 'utf8'))).toBe(compile(readFileSync(base, 'utf8')));
  });
});
