import { createLiquifySession } from './liquify-session.js';

type Source = Parameters<typeof createLiquifySession>[0];
type Patch = { data: Uint8ClampedArray };
type Preview<P extends Patch> = {
  canvas: Source['canvas'];
  createImageData(width: number, height: number): P;
  putImageData(patch: P, x: number, y: number): void;
};
const tileSize = 64;
const tileLimit = 32;

function selectionCoverage(mask: Source) {
  const { width, height } = mask.canvas;
  const columns = Math.ceil(width / tileSize);
  const cache = new Map<number, { width: number; alpha: Uint8Array }>();
  return (x: number, y: number) => {
    const left = Math.floor(x / tileSize) * tileSize;
    const top = Math.floor(y / tileSize) * tileSize;
    const key = (top / tileSize) * columns + left / tileSize;
    let tile = cache.get(key);
    if (tile) cache.delete(key);
    else {
      if (cache.size === tileLimit) cache.delete(cache.keys().next().value!);
      const w = Math.min(tileSize, width - left);
      const h = Math.min(tileSize, height - top);
      const { data } = mask.getImageData(left, top, w, h);
      const alpha = new Uint8Array(w * h);
      for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3];
      tile = { width: w, alpha };
    }
    cache.set(key, tile);
    return tile.alpha[(y - top) * tile.width + x - left] / 255;
  };
}

// Source and selection must remain immutable for the session. The caller
// supplies a separate preview already initialized from the original layer.
export function createLiquifyRasterSession<P extends Patch>(source: Source, preview: Preview<P>, mask?: Source) {
  const { width, height } = source.canvas;
  if (preview.canvas === source.canvas || preview.canvas === mask?.canvas) {
    throw new Error('Liquify preview must be a separate raster.');
  }
  if (
    preview.canvas.width !== width ||
    preview.canvas.height !== height ||
    (mask && (mask.canvas.width !== width || mask.canvas.height !== height))
  ) {
    throw new Error('Liquify raster dimensions must match.');
  }
  return createLiquifySession(
    source,
    ({ region, data }) => {
      const patch = preview.createImageData(region.w, region.h);
      patch.data.set(data);
      preview.putImageData(patch, region.x, region.y);
    },
    mask ? selectionCoverage(mask) : undefined,
  );
}
