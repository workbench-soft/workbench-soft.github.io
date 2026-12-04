import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { canMergeDown, fillSelectionPixels, mergeDown } from './engine/layer-raster-operations';

function surface() {
  const context = {
    globalAlpha: 1,
    drawImage: vi.fn(),
  };
  const canvas = { width: 10, height: 20, getContext: () => context } as unknown as HTMLCanvasElement;
  return { canvas, context };
}

function layer(id: number) {
  return {
    id,
    canvas: surface().canvas,
    visible: true,
    locked: false,
    blend: 'source-over',
    opacity: 0.5,
    text: { value: 'editable' },
    objectLayer: true,
    objectOrigin: 'source',
  };
}

describe('Typed raster layer operations', () => {
  it('rejects hidden, locked, nonnormal and retained off-canvas layers', () => {
    const lower = layer(1);
    const upper = layer(2);
    expect(canMergeDown([lower, upper], 2)).toBe(true);
    expect(canMergeDown([lower, upper], 1)).toBe(false);
    expect(canMergeDown([lower, { ...upper, locked: true }], 2)).toBe(false);
    expect(canMergeDown([lower, { ...upper, visible: false }], 2)).toBe(false);
    expect(canMergeDown([lower, { ...upper, blend: 'multiply' }], 2)).toBe(false);
    expect(canMergeDown([lower, upper], 2, () => ({ x: -1, y: 0, w: 10, h: 20 }))).toBe(false);
  });

  it('flattens only the merged pair into a fresh canvas', () => {
    const lower = layer(1);
    const upper = layer(2);
    const other = layer(3);
    const output = surface();
    const layers = [lower, upper, other];
    const result = mergeDown(layers, 2, () => output.canvas);
    expect(result?.activeId).toBe(1);
    expect(result?.layers[0]).toMatchObject({
      id: 1,
      canvas: output.canvas,
      opacity: 1,
      text: null,
      objectLayer: false,
    });
    expect(result?.layers[0]).not.toHaveProperty('objectOrigin');
    expect(result?.layers[1]).toBe(other);
    expect(output.context.drawImage.mock.calls).toEqual([
      [lower.canvas, 0, 0],
      [upper.canvas, 0, 0],
    ]);
    expect(layers).toEqual([lower, upper, other]);
    expect(lower.text).toEqual({ value: 'editable' });
  });

  it('fills selected coverage while retaining unselected pixels', () => {
    const pixels = new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 0, 0, 10, 20, 30, 255]);
    const mask = new Uint8ClampedArray([0, 0, 0, 255, 0, 0, 0, 128, 0, 0, 0, 0]);
    fillSelectionPixels(pixels, mask, '#0000ff');
    expect([...pixels]).toEqual([0, 0, 255, 255, 0, 0, 255, 128, 10, 20, 30, 255]);
  });
});

it('keeps standalone layer raster operations synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/layer-raster-operations.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(
    new URL('../../public/paint/modules/layer-raster-operations.js', import.meta.url),
    'utf8',
  );
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
