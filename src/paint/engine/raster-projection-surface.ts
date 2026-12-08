import { copyRasterSurface } from './raster-surface.js';
import { unionRegion, type DirtyRegion } from './dirty-region.js';

type RasterLayer = { layerKey: string; canvas: HTMLCanvasElement; text?: unknown };
type Projection = { layerId: string; region: DirtyRegion; pixels: Uint8ClampedArray };

// Prepare all replacement canvases before publishing any changes. Old canvases
// remain immutable for history and recovery; remote updates must not call remember().
export function projectRasterLayers<L extends RasterLayer>(
  layers: readonly L[],
  updates: readonly Projection[],
  width: number,
  height: number,
  makeCanvas: () => HTMLCanvasElement,
  hasRetained: (canvas: HTMLCanvasElement) => boolean = () => false,
) {
  const replacements = new Map<string, L>();
  let dirty: DirtyRegion | null = null;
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
    context.putImageData(new ImageData(pixels as Uint8ClampedArray<ArrayBuffer>, w, h), x, y);
    replacements.set(layerId, { ...item, canvas });
    dirty = unionRegion(dirty, region);
  }
  return { layers: layers.map((item) => replacements.get(item.layerKey) ?? item), dirty };
}
