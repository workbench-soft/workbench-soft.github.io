import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { decodeProjectLayers } from './engine/project-layer-decoder';

function fixture() {
  const canvas = { width: 20, height: 10 } as HTMLCanvasElement;
  const layers = [
    { name: 'First', png: 'png', pixelId: 0 },
    { name: 'Second', png: 'png', pixelId: 0 },
  ];
  const project = { width: 20, height: 10, layers, active: 1 };
  const pixels = new Map<number, HTMLCanvasElement>();
  let id = 0;
  const ports = {
    recovery: true,
    validateProject: vi.fn(),
    validateLayer: vi.fn(),
    validateSource: vi.fn(),
    validateImages: vi.fn(async () => {}),
    reserve: vi.fn(),
    newLayer: vi.fn((_name: string, width: number, height: number) => ({
      id: ++id,
      canvas: { width, height } as HTMLCanvasElement,
    })),
    decodeRaster: vi.fn(async () => {}),
    restoreSource: vi.fn(async () => {}),
    metadata: (layer: (typeof layers)[number]) => ({ name: layer.name }),
  };
  return { canvas, project, pixels, ports };
}

describe('Paint typed project layer decoder', () => {
  it('reuses the same decoded canvas for recovery pixel IDs', async () => {
    const { project, pixels, ports } = fixture();
    const result = await decodeProjectLayers(project, pixels, ports);
    expect(result.activeId).toBe(2);
    expect(result.layers.map((layer) => layer.name)).toEqual(['First', 'Second']);
    expect(result.layers[0]!.canvas).toBe(result.layers[1]!.canvas);
    expect(ports.decodeRaster).toHaveBeenCalledOnce();
    expect(ports.reserve).toHaveBeenCalledOnce();
    expect(ports.restoreSource).toHaveBeenCalledTimes(2);
    expect(ports.newLayer).toHaveBeenLastCalledWith('Second', 1, 1);
  });

  it('validates every layer before allocating a canvas', async () => {
    const { project, pixels, ports } = fixture();
    ports.validateLayer
      .mockImplementationOnce(() => {})
      .mockImplementationOnce(() => {
        throw Error('Invalid layer');
      });
    await expect(decodeProjectLayers(project, pixels, ports)).rejects.toThrow('Invalid layer');
    expect(ports.newLayer).not.toHaveBeenCalled();
    expect(ports.reserve).not.toHaveBeenCalled();
  });

  it('rejects incorrectly sized shared recovery rasters', async () => {
    const { project, pixels, ports } = fixture();
    pixels.set(0, { width: 1, height: 1 } as HTMLCanvasElement);
    await expect(decodeProjectLayers(project, pixels, ports)).rejects.toThrow('Incorrect layer size');
    expect(ports.decodeRaster).not.toHaveBeenCalled();
  });

  it('uses independent layers and falls back to the last active layer for portable projects', async () => {
    const { project, pixels, ports } = fixture();
    ports.recovery = false;
    const result = await decodeProjectLayers({ ...project, active: -1 }, pixels, ports);
    expect(result.activeId).toBe(2);
    expect(result.layers[0]!.canvas).not.toBe(result.layers[1]!.canvas);
    expect(ports.decodeRaster).toHaveBeenCalledTimes(2);
    expect(ports.reserve).not.toHaveBeenCalled();
    expect(pixels.size).toBe(0);
  });

  it('keeps the standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/project-layer-decoder.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(
      new URL('../../public/paint/modules/project-layer-decoder.js', import.meta.url),
      'utf8',
    );
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
