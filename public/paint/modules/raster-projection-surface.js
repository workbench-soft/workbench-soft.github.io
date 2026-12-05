import { copyRasterSurface } from './raster-surface.js';
import { unionRegion } from './dirty-region.js';

// Prepare all replacement canvases before publishing any changes. Old canvases
// remain immutable for history and recovery; remote updates must not call remember().
/** @param {(canvas: HTMLCanvasElement) => boolean} [hasRetained] */
export function projectRasterLayers(layers, updates, width, height, makeCanvas, hasRetained = () => false) {
  const replacements = new Map();
  let dirty = null;
  for (const { layerId, region, pixels } of updates) {
    const item = layers.find((layer) => layer.layerKey === layerId);
    if (!item || replacements.has(layerId) || item.text || hasRetained(item.canvas))
      throw new Error('Shared raster projection requires a plain raster layer.');
    const { x, y, w, h } = region;
    if (
      ![x, y, w, h].every(Number.isSafeInteger) ||
      x < 0 ||
      y < 0 ||
      w < 1 ||
      h < 1 ||
      x + w > width ||
      y + h > height ||
      item.canvas.width !== width ||
      item.canvas.height !== height ||
      !(pixels instanceof Uint8ClampedArray) ||
      pixels.length !== w * h * 4
    )
      throw new RangeError('Invalid shared raster projection.');
    const { canvas, context } = copyRasterSurface(makeCanvas, item.canvas, width, height, true);
    context.putImageData(new ImageData(pixels, w, h), x, y);
    replacements.set(layerId, { ...item, canvas });
    dirty = unionRegion(dirty, region);
  }
  return { layers: layers.map((item) => replacements.get(item.layerKey) ?? item), dirty };
}
