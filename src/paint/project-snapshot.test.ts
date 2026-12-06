import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { encodeProjectSnapshot } from './engine/project-snapshot';

describe('Paint project snapshot serialization', () => {
  it('retains shared pixel IDs, layer ordering, source raster and resize history', async () => {
    const first = {} as HTMLCanvasElement;
    const second = {} as HTMLCanvasElement;
    const layers = [
      { id: 1, canvas: first },
      { id: 2, canvas: second },
      { id: 3, canvas: first },
    ];
    const state = { width: 20, height: 10, layers, activeId: 2 };
    const pixels = new Map<HTMLCanvasElement, number>();
    const originalRaster = { pixelId: 7 };
    const encodeSource = vi.fn(async (canvas: HTMLCanvasElement) => (canvas === second ? originalRaster : undefined));
    const ports = {
      encodeSource,
      encodeLayer: async (layer: (typeof layers)[number]) => ({ name: String(layer.id) }),
      header: () => ({ format: 'workbench-paint', version: 1 }),
      resized: (value: unknown) => value === state,
    };
    expect(await encodeProjectSnapshot(state, pixels, ports)).toEqual({
      format: 'workbench-paint',
      version: 1,
      layers: [
        { name: '1', pixelId: 0 },
        { name: '2', pixelId: 1, originalRaster },
        { name: '3', pixelId: 0 },
      ],
      resized: true,
    });
    expect(pixels.size).toBe(2);
    expect(encodeSource).toHaveBeenCalledWith(second, pixels);
    const later = { ...state, layers: [layers[1]!] };
    expect(await encodeProjectSnapshot(later, pixels, ports)).toMatchObject({
      layers: [{ pixelId: 1 }],
      resized: false,
    });
  });

  it('propagates encoding failure without returning a partial snapshot', async () => {
    const canvas = {} as HTMLCanvasElement;
    const state = { width: 1, height: 1, layers: [{ id: 1, canvas }], activeId: 1 };
    const header = vi.fn();
    await expect(
      encodeProjectSnapshot(state, new Map(), {
        encodeSource: async () => undefined,
        encodeLayer: async () => {
          throw new Error('PNG encoding failed');
        },
        header,
        resized: () => false,
      }),
    ).rejects.toThrow('PNG encoding failed');
    expect(header).not.toHaveBeenCalled();
  });

  it('keeps the standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/project-snapshot.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/project-snapshot.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
