import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { shouldDeferPointerAction } from './engine/pointer-input';
import { transformFramePresentation } from './engine/transform-frame';

describe('Paint viewport overlays and touch routing', () => {
  it('positions transform controls in screen coordinates without repainting a canvas', () => {
    const bounds = { x: 10, y: 20, w: 60, h: 30 };
    const at = (zoom: number, navigating = false) =>
      transformFramePresentation(bounds, false, 'transform', navigating, zoom, 960, 600, 0);
    expect(at(1)).toMatchObject({
      hidden: false,
      style: { left: '10px', top: '20px', width: '60px', height: '30px' },
    });
    expect(at(8)).toMatchObject({
      hidden: false,
      style: { left: '80px', top: '160px', width: '480px', height: '240px' },
    });
    expect(at(8, true)).toMatchObject({ hidden: true, style: null });
  });

  it('keeps selected smart object frames visible and identifies off-canvas bounds', () => {
    const bounds = { x: -60, y: 0, w: 50, h: 30 };
    expect(transformFramePresentation(bounds, true, 'smart', false, 1, 960, 600, 0.5)).toMatchObject({
      hidden: false,
      offCanvas: true,
      style: { transform: 'rotate(0.5rad)' },
    });
    expect(transformFramePresentation(bounds, false, 'smart', false, 1, 960, 600, 0)).toMatchObject({
      hidden: true,
      style: null,
    });
  });

  it('starts corner drags immediately instead of treating them as deferred taps', () => {
    expect(shouldDeferPointerAction(true, false, false, 'wand', false)).toBe(true);
    expect(shouldDeferPointerAction(true, true, false, 'wand', false)).toBe(false);
    expect(shouldDeferPointerAction(true, true, false, 'smart', false)).toBe(false);
    expect(shouldDeferPointerAction(true, false, false, 'text', false)).toBe(true);
    expect(shouldDeferPointerAction(true, false, true, 'text', false)).toBe(false);
    expect(shouldDeferPointerAction(true, false, false, 'clone', false)).toBe(false);
    expect(shouldDeferPointerAction(true, false, false, 'clone', true)).toBe(true);
  });

  it('keeps transform frame runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/transform-frame.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/transform-frame.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
