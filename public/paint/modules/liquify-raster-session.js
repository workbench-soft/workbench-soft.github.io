// Generated from src/paint/engine/liquify-raster-session.ts. Do not edit directly.
import { createLiquifySession } from './liquify-session.js';
const tileSize = 64;
const tileLimit = 32;
function selectionCoverage(mask) {
  const { width, height } = mask.canvas;
  const columns = Math.ceil(width / tileSize);
  const cache = new Map();
  return (x, y) => {
    const left = Math.floor(x / tileSize) * tileSize;
    const top = Math.floor(y / tileSize) * tileSize;
    const key = (top / tileSize) * columns + left / tileSize;
    let tile = cache.get(key);
    if (tile) cache.delete(key);
    else {
      if (cache.size === tileLimit) cache.delete(cache.keys().next().value);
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
export function createLiquifyRasterSession(source, preview, mask) {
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
