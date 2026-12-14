import type { DirtyRegion } from './dirty-region.js';
import type { LiquifyField } from './liquify-field.js';

type Source = {
  canvas: { width: number; height: number };
  getImageData(x: number, y: number, w: number, h: number): { data: Uint8ClampedArray; width: number };
};
const tileSize = 64;
const tileLimit = 16;

// The source canvas must stay immutable for the lifetime of a warp session.
// Cache only a small set of source tiles, even for a large document.
export function createLiquifyRenderer(source: Source) {
  const { width, height } = source.canvas;
  const cache = new Map<string, ReturnType<Source['getImageData']>>();

  function pixel(x: number, y: number) {
    const left = Math.floor(x / tileSize) * tileSize;
    const top = Math.floor(y / tileSize) * tileSize;
    const key = left + ':' + top;
    let tile = cache.get(key);
    if (tile) cache.delete(key);
    else {
      if (cache.size === tileLimit) cache.delete(cache.keys().next().value!);
      tile = source.getImageData(left, top, Math.min(tileSize, width - left), Math.min(tileSize, height - top));
    }
    cache.set(key, tile);
    const i = ((y - top) * tile.width + x - left) * 4;
    return tile.data.subarray(i, i + 4);
  }

  function sample(x: number, y: number, output: Uint8ClampedArray, offset: number) {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const tx = x - x0;
    const ty = y - y0;
    if (!tx && !ty) {
      output.set(pixel(x0, y0), offset);
      return;
    }
    const x1 = Math.min(x0 + 1, width - 1);
    const y1 = Math.min(y0 + 1, height - 1);
    const corners = [pixel(x0, y0), pixel(x1, y0), pixel(x0, y1), pixel(x1, y1)];
    const weights = [(1 - tx) * (1 - ty), tx * (1 - ty), (1 - tx) * ty, tx * ty];
    let alpha = 0;
    let red = 0;
    let green = 0;
    let blue = 0;
    for (let i = 0; i < 4; i++) {
      const a = corners[i][3] * weights[i];
      alpha += a;
      red += corners[i][0] * a;
      green += corners[i][1] * a;
      blue += corners[i][2] * a;
    }
    output[offset] = alpha ? red / alpha : 0;
    output[offset + 1] = alpha ? green / alpha : 0;
    output[offset + 2] = alpha ? blue / alpha : 0;
    output[offset + 3] = alpha;
  }

  function render(field: LiquifyField, region: DirtyRegion) {
    if (field.width !== width || field.height !== height) throw new Error('Liquify source dimensions changed.');
    const data = new Uint8ClampedArray(region.w * region.h * 4);
    for (let row = 0; row < region.h; row++) {
      for (let col = 0; col < region.w; col++) {
        const point = field.sourceAt(region.x + col, region.y + row);
        sample(point.x, point.y, data, (row * region.w + col) * 4);
      }
    }
    return data;
  }

  return {
    render,
    get cachedTiles() {
      return cache.size;
    },
  };
}
