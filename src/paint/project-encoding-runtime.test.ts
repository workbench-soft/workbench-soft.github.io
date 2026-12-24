import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { createProjectEncoder } from './engine/project-encoding';
import { layerMetadata } from './engine/project-format';
import { createRasterTransformCache } from './engine/raster-transform-source';
import { encodePortable, stubFileReader } from './portable-project-fixture';

function raster(label: string, width = 2, height = 3) {
  const png = new Blob([label], { type: 'image/png' });
  const toBlob = vi.fn((callback: BlobCallback) => callback(png));
  const canvas = { width, height, toBlob } as unknown as HTMLCanvasElement;
  return { canvas, png, toBlob };
}

const dataUrl = (label: string) => 'data:image/png;base64,' + btoa(label);

function fixture() {
  const current = raster('current');
  const original = raster('original', 1, 2);
  const cache = createRasterTransformCache<HTMLCanvasElement>();
  const bounds = { x: 0, y: 0, w: 1, h: 2 };
  const matrix = [1, 0, 0, 1, 2, 3] as [number, number, number, number, number, number];
  cache.restore(current.canvas, { canvas: original.canvas, bounds, matrix });
  const layer = {
    id: 7,
    canvas: current.canvas,
    name: 'Ink',
    visible: true,
    locked: false,
    opacity: 0.5,
    blend: 'source-over',
    layerKey: 'b'.repeat(32),
    objectLayer: true,
    objectOrigin: 'source',
  };
  const state = { width: 2, height: 3, activeId: 7, layers: [layer] };
  return { current, original, cache, bounds, matrix, layer, state };
}

describe('Paint canonical project serialization', () => {
  it('retains portable metadata and original raster without canvas or transient layer identity', async () => {
    stubFileReader();
    const { state, layer, cache, bounds, matrix } = fixture();
    const project = await encodePortable(state, cache);
    expect(project).toMatchObject({ version: 1, active: 0, width: 2, height: 3 });
    expect(project.layers[0]).toMatchObject({
      name: layer.name,
      layerKey: layer.layerKey,
      objectOrigin: 'source',
      png: dataUrl('current'),
      originalRaster: { width: 1, height: 2, bounds, matrix, png: dataUrl('original') },
    });
    expect(project.layers[0]).not.toHaveProperty('canvas');
    expect(project.layers[0]).not.toHaveProperty('id');
    expect(JSON.stringify(project)).not.toMatch(/pixelId|resized/);
    expect(layerMetadata({ ...layer, layerKey: 'invalid' })).not.toHaveProperty('layerKey');
  });

  it('reuses compressed originals and pixel IDs across metadata-only history changes', async () => {
    const { state, layer, current, original, cache } = fixture();
    const encode = createProjectEncoder(new WeakSet([state]), cache);
    const pixels = new Map<HTMLCanvasElement, number>();
    const first = await encode(state, pixels);
    const second = await encode({ ...state, layers: [{ ...layer, opacity: 0.8 }] }, pixels);
    expect(first).toMatchObject({ resized: true, layers: [{ pixelId: 0, originalRaster: { pixelId: 1 } }] });
    expect(second).toMatchObject({ resized: false, layers: [{ opacity: 0.8, pixelId: 0 }] });
    expect(first.layers[0].png).toBe(second.layers[0].png);
    expect(first.layers[0].originalRaster?.png).toBe(second.layers[0].originalRaster?.png);
    expect(pixels.size).toBe(2);
    expect(current.toBlob).toHaveBeenCalledTimes(1);
    expect(original.toBlob).toHaveBeenCalledTimes(1);
  });

  it('can retry a rejected PNG compression on the same canvas', async () => {
    const { state, current } = fixture();
    current.toBlob.mockImplementationOnce((callback) => callback(null));
    const encode = createProjectEncoder(new WeakSet());
    await expect(encode(state, new Map())).rejects.toThrow('Could not encode a recovery layer');
    const result = await encode(state, new Map());
    expect(result.layers[0].png).toBe(current.png);
    expect(current.toBlob).toHaveBeenCalledTimes(2);
  });

  it.each(['project-format', 'project-encoding'])('keeps %s synchronized with its standalone module', (name) => {
    const source = readFileSync(new URL('./engine/' + name + '.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/' + name + '.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
