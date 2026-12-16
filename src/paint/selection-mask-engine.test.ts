import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { aiSelectionBounds, blendMaskedPixel, samePixels } from './engine/pixel-blending';
import { compositeSelection, selectionFeatherRadius } from './engine/selection-mask';

describe('Paint typed selection mask and blending', () => {
  it('normalizes feather values to the existing integer pixel range', () => {
    expect(['bad', -10, 3.6, 100].map(selectionFeatherRadius)).toEqual([0, 0, 4, 64]);
  });

  it('feathers only a new operand when subtracting from the accumulated mask', () => {
    const mock = {
      save: vi.fn(),
      restore: vi.fn(),
      clearRect: vi.fn(),
      drawImage: vi.fn(),
      globalCompositeOperation: 'source-over',
    };
    const context = mock as unknown as CanvasRenderingContext2D;
    const mask = { width: 40, height: 30 } as HTMLCanvasElement;
    const operandContext = {} as CanvasRenderingContext2D;
    const operand = { width: 0, height: 0, getContext: () => operandContext } as unknown as HTMLCanvasElement;
    const feathered = {} as HTMLCanvasElement;
    const draw = vi.fn();
    const makeCanvas = vi.fn(() => operand);
    const feather = vi.fn(() => feathered);
    compositeSelection(mask, context, draw, 'subtract', 6, makeCanvas, feather);
    expect(operand).toMatchObject({ width: 40, height: 30 });
    expect(draw).toHaveBeenCalledWith(operandContext);
    expect(feather).toHaveBeenCalledWith(operand, 6);
    expect(mock.drawImage).toHaveBeenCalledWith(feathered, 0, 0);
    expect(mock.globalCompositeOperation).toBe('destination-out');
    expect(mock.clearRect).not.toHaveBeenCalled();
    expect(mock.restore).toHaveBeenCalledOnce();
  });

  it('restores canvas state after drawing or feathering fails', () => {
    const mock = {
      save: vi.fn(),
      restore: vi.fn(),
      clearRect: vi.fn(),
      drawImage: vi.fn(),
      globalCompositeOperation: 'source-over',
    };
    const context = mock as unknown as CanvasRenderingContext2D;
    const mask = { width: 10, height: 10 } as HTMLCanvasElement;
    const operand = {
      width: 0,
      height: 0,
      getContext: () => ({} as CanvasRenderingContext2D),
    } as HTMLCanvasElement;
    const draw = vi.fn(() => {
      throw new Error('Draw failed');
    });
    expect(() => compositeSelection(mask, context, draw, 'replace', 0, () => operand, () => operand)).toThrow(
      'Draw failed',
    );
    expect(mock.restore).toHaveBeenCalledTimes(1);
    expect(() =>
      compositeSelection(mask, context, () => {}, 'subtract', 4, () => operand, () => {
        throw new Error('Feather failed');
      }),
    ).toThrow('Feather failed');
    expect(mock.restore).toHaveBeenCalledTimes(2);
  });

  it('replaces coverage directly when feathering is disabled', () => {
    const mock = {
      save: vi.fn(),
      restore: vi.fn(),
      clearRect: vi.fn(),
      globalCompositeOperation: 'destination-out',
    };
    const context = mock as unknown as CanvasRenderingContext2D;
    const mask = { width: 40, height: 30 } as HTMLCanvasElement;
    const draw = vi.fn();
    const makeCanvas = vi.fn(() => mask);
    const feather = vi.fn(() => mask);
    compositeSelection(mask, context, draw, 'replace', 0, makeCanvas, feather);
    expect(mock.clearRect).toHaveBeenCalledWith(0, 0, 40, 30);
    expect(mock.globalCompositeOperation).toBe('source-over');
    expect(draw).toHaveBeenCalledWith(context);
    expect(makeCanvas).not.toHaveBeenCalled();
    expect(feather).not.toHaveBeenCalled();
  });

  it('finds inclusive nonzero-alpha bounds and distinguishes unequal pixels', () => {
    const pixels = new Uint8ClampedArray(24);
    expect(aiSelectionBounds(pixels, 3, 2)).toBeNull();
    pixels[7] = 1;
    pixels[23] = 255;
    expect(aiSelectionBounds(pixels, 3, 2)).toEqual({ left: 1, top: 0, width: 2, height: 2 });
    expect(samePixels(pixels, pixels.slice())).toBe(true);
    expect(samePixels(pixels, new Uint8ClampedArray(24))).toBe(false);
  });

  it('uses alpha-weighted interpolation and leaves zero-coverage pixels untouched', () => {
    const target = new Uint8ClampedArray([255, 0, 0, 255]);
    const generated = new Uint8ClampedArray([0, 0, 255, 0]);
    blendMaskedPixel(target, 0, generated, 0, 0);
    expect([...target]).toEqual([255, 0, 0, 255]);
    blendMaskedPixel(target, 0, generated, 0, 0.5);
    expect([...target]).toEqual([255, 0, 0, 128]);
    blendMaskedPixel(target, 0, generated, 0, 1);
    expect([...target]).toEqual([0, 0, 0, 0]);
  });
});

for (const module of ['pixel-blending', 'selection-mask']) {
  it(`keeps ${module} standalone runtime synchronized with TypeScript`, () => {
    const source = readFileSync(new URL(`./engine/${module}.ts`, import.meta.url), 'utf8');
    const runtime = readFileSync(new URL(`../../public/paint/modules/${module}.js`, import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
}
