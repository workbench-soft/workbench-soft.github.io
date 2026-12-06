import { vi } from 'vitest';
import { createRasterTransformCache } from './engine/raster-transform-source';
import { sharedCanvas, stubSharedImageData } from './shared-canvas-fixture';

export const sharedSurfaceBlends = new Set(['source-over']);
export function sharedSurfaceFixture() {
  stubSharedImageData();
  let id = 0;
  const surfaces: ReturnType<typeof sharedCanvas>[] = [];
  const makeCanvas = vi.fn(() => {
    const surface = sharedCanvas();
    surfaces.push(surface);
    return surface.canvas;
  });
  const newLayer = (name: string, width: number, height: number) => ({
    id: ++id,
    name,
    canvas: sharedCanvas(width, height).canvas,
  });
  const rasterTransforms = createRasterTransformCache();
  return { surfaces, makeCanvas, newLayer, rasterTransforms };
}
