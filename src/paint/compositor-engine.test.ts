import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { strokeRegion, unionRegion } from './engine/dirty-region';
import { renderLayersToCanvas } from './engine/layer-compositor';
import { createStrokeCompositor } from './engine/stroke-compositor';

function context() {
  return {
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
  };
}

describe('Paint compositor engine', () => {
  it('clips dirty regions to the canvas and merges adjacent stroke coverage', () => {
    const a = strokeRegion({ x: -10, y: 3 }, { x: 8, y: 9 }, 4, 20, 20);
    expect(a).toEqual({ x: 0, y: 0, w: 13, h: 14 });
    const b = { x: 10, y: 10, w: 10, h: 10 };
    expect(unionRegion(null, a)).toBe(a);
    expect(unionRegion(a, b)).toEqual({ x: 0, y: 0, w: 20, h: 20 });
  });

  it('clips partial layer rendering and ignores hidden layers', () => {
    const ctx = context();
    const canvas = {} as HTMLCanvasElement;
    const region = { x: 2, y: 3, w: 4, h: 5 };
    renderLayersToCanvas(
      ctx as unknown as CanvasRenderingContext2D,
      { width: 20, height: 20 },
      [
        { visible: false, opacity: 1, blend: 'source-over', canvas },
        { visible: true, opacity: 0.5, blend: 'multiply', canvas },
      ],
      region,
    );
    expect(ctx.rect).toHaveBeenCalledWith(2, 3, 4, 5);
    expect(ctx.clip).toHaveBeenCalledOnce();
    expect(ctx.clearRect).toHaveBeenCalledWith(2, 3, 4, 5);
    expect(ctx.drawImage).toHaveBeenCalledExactlyOnceWith(canvas, 2, 3, 4, 5, 2, 3, 4, 5);
    expect(ctx.globalAlpha).toBe(0.5);
    expect(ctx.globalCompositeOperation).toBe('multiply');
    expect(ctx.restore).toHaveBeenCalledOnce();
  });

  it('restores the layer compositor state even when a layer cannot be drawn', () => {
    const ctx = context();
    ctx.drawImage.mockImplementationOnce(() => {
      throw Error('draw failed');
    });
    expect(() =>
      renderLayersToCanvas(ctx as unknown as CanvasRenderingContext2D, { width: 20, height: 20 }, [
        { visible: true, opacity: 0.5, blend: 'multiply', canvas: {} as HTMLCanvasElement },
      ]),
    ).toThrow('draw failed');
    expect(ctx.restore).toHaveBeenCalledOnce();
  });

  it('reuses one scratch surface for masked strokes and skips empty regions', () => {
    const scratch = context();
    const surface = { width: 0, height: 0, getContext: () => scratch };
    const makeCanvas = vi.fn(() => surface as unknown as HTMLCanvasElement);
    const layer = { width: 20, height: 20 } as HTMLCanvasElement;
    const mask = {} as HTMLCanvasElement;
    const before = {} as HTMLCanvasElement;
    const target = context();
    const ctx = target as unknown as CanvasRenderingContext2D;
    const composite = createStrokeCompositor(makeCanvas, layer, mask);
    const region = { x: 2, y: 3, w: 4, h: 5 };
    composite(ctx, before, false, 0.5, true, { ...region, w: 0 });
    expect(target.drawImage).not.toHaveBeenCalled();
    composite(ctx, before, false, 0.5, true, region);
    composite(ctx, before, true, 0.5, true, region);
    expect(makeCanvas).toHaveBeenCalledOnce();
    expect(surface).toMatchObject({ width: 4, height: 5 });
    expect(scratch.drawImage).toHaveBeenCalledWith(mask, 2, 3, 4, 5, 0, 0, 4, 5);
    expect(target.drawImage).toHaveBeenCalledWith(surface, 2, 3);
    expect(target.globalCompositeOperation).toBe('destination-out');
    expect(target.restore).toHaveBeenCalledTimes(2);
  });
});

describe('standalone compositor runtime parity', () => {
  it.each(['dirty-region', 'layer-compositor', 'stroke-compositor'])('matches TypeScript: %s', (name) => {
    const source = readFileSync(new URL(`./engine/${name}.ts`, import.meta.url), 'utf8');
    const runtime = readFileSync(new URL(`../../public/paint/modules/${name}.js`, import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
