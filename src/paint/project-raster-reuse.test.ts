import { afterEach, expect, it, vi } from 'vitest';
import { decodeProject } from './engine/project-decode';
import { projectRasterFixture } from './project-raster-decoding-fixture';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('reads two shared recovery PNG headers once across 52 snapshots and retained-source restores', async () => {
  const { project, layer, options } = projectRasterFixture(true);
  const original = new Blob([layer.png], { type: 'image/png' });
  const currentReads = vi.spyOn(layer.png as Blob, 'slice');
  const originalReads = vi.spyOn(original, 'slice');
  const decode = vi.fn(async () => {});
  vi.stubGlobal(
    'Image',
    class {
      naturalWidth = 1;
      naturalHeight = 1;
      decode = decode;
    },
  );
  let id = 0;
  const newLayer = (_name: string, width: number, height: number) => ({
    id: ++id,
    canvas: { width, height, getContext: () => ({ drawImage() {} }) } as unknown as HTMLCanvasElement,
  });
  const candidate = {
    ...project,
    layers: [
      {
        ...layer,
        pixelId: 0,
        originalRaster: {
          png: original,
          pixelId: 1,
          bounds: { x: 0, y: 0, w: 1, h: 1 },
          matrix: [1, 0, 0, 1, 0, 0],
        },
      },
    ],
  };
  const pixels = new Map();
  let first;
  for (let i = 0; i < 52; i++) {
    const decoded = await decodeProject(candidate, { ...options, newLayer, pixels });
    first ??= decoded.layers[0].canvas;
    expect(decoded.layers[0].canvas).toBe(first);
  }
  expect(currentReads).toHaveBeenCalledOnce();
  expect(originalReads).toHaveBeenCalledOnce();
  expect(decode).toHaveBeenCalledTimes(2);
});
