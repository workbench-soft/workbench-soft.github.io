import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { createLayerBoundsCache, pixelBounds } from './engine/pixel-bounds';

function fixture(width: number, height: number) {
  const data = new Uint8ClampedArray(width * height * 4);
  const getImageData = vi.fn(() => ({ data }));
  const canvas = { width, height, getContext: () => ({ getImageData }) } as unknown as HTMLCanvasElement;
  const setAlpha = (x: number, y: number, alpha: number) => {
    data[(y * width + x) * 4 + 3] = alpha;
  };
  return { canvas, data, setAlpha, getImageData };
}

describe('Paint pixel bounds', () => {
  it('ignores transparent RGB and includes every nonzero alpha pixel', () => {
    const { canvas, data, setAlpha, getImageData } = fixture(8, 6);
    data[0] = 255;
    expect(pixelBounds(canvas)).toBeNull();
    setAlpha(2, 1, 1);
    setAlpha(7, 4, 255);
    expect(pixelBounds(canvas)).toEqual({ x: 2, y: 1, w: 6, h: 4 });
    expect(getImageData).toHaveBeenLastCalledWith(0, 0, 8, 6);
  });

  it('caches empty and nonempty bounds by canvas identity until invalidated', () => {
    const a = fixture(5, 5);
    const b = fixture(5, 5);
    const cache = createLayerBoundsCache();
    expect(cache.get(a.canvas)).toBeNull();
    a.setAlpha(4, 3, 255);
    expect(cache.get(a.canvas)).toBeNull();
    expect(a.getImageData).toHaveBeenCalledOnce();
    cache.invalidate(a.canvas);
    expect(cache.get(a.canvas)).toEqual({ x: 4, y: 3, w: 1, h: 1 });
    expect(cache.get(b.canvas)).toBeNull();
    expect(a.getImageData).toHaveBeenCalledTimes(2);
  });

  it('supports retained geometry without reading raster pixels', () => {
    const { canvas, getImageData } = fixture(4, 4);
    const bounds = { x: -10, y: 2, w: 20, h: 5 };
    const read = vi.fn(() => bounds);
    const cache = createLayerBoundsCache(read);
    expect(cache.get(canvas)).toBe(bounds);
    expect(cache.get(canvas)).toBe(bounds);
    expect(read).toHaveBeenCalledExactlyOnceWith(canvas);
    expect(getImageData).not.toHaveBeenCalled();
  });

  it('reports unavailable canvas contexts', () => {
    const canvas = { width: 2, height: 2, getContext: () => null } as unknown as HTMLCanvasElement;
    expect(() => pixelBounds(canvas)).toThrow('Canvas 2D context is unavailable.');
  });
});

it('keeps standalone pixel bounds synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/pixel-bounds.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/pixel-bounds.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
