import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { createTextBoundsCache, measureTextBounds, textFont } from '../paint/engine/text-bounds';

const text = {
  value: 'First\n\nLast',
  font: 'sans-serif',
  color: '#000000',
  size: 20,
  x: -50,
  y: 10,
  sx: 1,
  sy: 1,
  bold: true,
  italic: true,
};

function context() {
  return {
    font: '',
    textBaseline: '',
    save: vi.fn(),
    restore: vi.fn(),
    measureText: vi.fn(() => ({
      actualBoundingBoxLeft: 1,
      actualBoundingBoxRight: 9,
      actualBoundingBoxAscent: -2,
      actualBoundingBoxDescent: 10,
    })),
  };
}

describe('Editable text geometry', () => {
  it('keeps glyph bounds outside the canvas and preserves blank line spacing', () => {
    const ctx = context();
    expect(measureTextBounds(ctx as unknown as CanvasRenderingContext2D, text)).toEqual({
      x: -51,
      y: 12,
      w: 10,
      h: 56,
    });
    expect(ctx.measureText.mock.calls).toEqual([['First'], ['Last']]);
    expect(ctx.font).toBe(textFont(text));
    expect(ctx.textBaseline).toBe('top');
    expect(ctx.restore).toHaveBeenCalledOnce();
  });

  it('applies the full affine matrix to multiline glyph bounds', () => {
    const ctx = context();
    const rotated = { ...text, x: 100, y: 20, matrix: [0, 1, -1, 0] as [number, number, number, number] };
    expect(measureTextBounds(ctx as unknown as CanvasRenderingContext2D, rotated)).toEqual({
      x: 42,
      y: 19,
      w: 56,
      h: 10,
    });
  });

  it('caches immutable canvases and measures newly edited text independently', () => {
    const cache = createTextBoundsCache();
    const ctx = context();
    const original = { getContext: () => ctx } as unknown as HTMLCanvasElement;
    const edited = { getContext: () => ctx } as unknown as HTMLCanvasElement;
    cache.remember(original, text);
    cache.remember(original, text);
    cache.remember(edited, { ...text, x: 0 });
    expect(cache.get(original)?.x).toBe(-51);
    expect(cache.get(edited)?.x).toBe(-1);
    expect(ctx.measureText).toHaveBeenCalledTimes(4);
  });

  it('leaves failed measurements uncached and restores the context', () => {
    const cache = createTextBoundsCache();
    const ctx = context();
    const canvas = { getContext: () => ctx } as unknown as HTMLCanvasElement;
    ctx.measureText.mockImplementationOnce(() => {
      throw new Error('Font measurement failed.');
    });
    expect(() => cache.remember(canvas, text)).toThrow('Font measurement failed.');
    expect(ctx.restore).toHaveBeenCalledOnce();
    expect(cache.get(canvas)).toBeUndefined();
    cache.remember(canvas, text);
    expect(cache.get(canvas)?.x).toBe(-51);
  });

  it('reports an unavailable canvas context', () => {
    const canvas = { getContext: () => null } as unknown as HTMLCanvasElement;
    expect(() => createTextBoundsCache().remember(canvas, text)).toThrow('Canvas 2D context is unavailable.');
  });
});

it('keeps standalone text bounds synchronized with TypeScript', () => {
  const source = readFileSync(new URL('../paint/engine/text-bounds.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/text-bounds.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
