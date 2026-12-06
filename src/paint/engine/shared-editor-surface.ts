import type { SharedCanvasDocument } from '../collaboration/editor-port';
import { createSharedObjectSurface, type SharedObjectSurfacePorts } from './shared-object-surface.js';

type CanvasLayer = { id: number; canvas: HTMLCanvasElement };

// Allocate and validate the entire replacement before touching the live editor.
export function prepareSharedSurface<L extends CanvasLayer>(
  document: SharedCanvasDocument,
  newLayer: (name: string, width: number, height: number) => L,
  blends: ReadonlySet<string>,
  objects?: SharedObjectSurfacePorts,
) {
  const { width, height, layers } = document;
  if (
    ![width, height].every(Number.isSafeInteger) ||
    width < 1 ||
    height < 1 ||
    width * height > 8_000_000 ||
    !Array.isArray(layers) ||
    !layers.length ||
    layers.length > 32 ||
    layers.length * width * height > 32_000_000
  )
    throw new RangeError('Invalid shared canvas dimensions or layer capacity.');
  const ids = new Set<string>();
  const sources = createSharedObjectSurface(objects);
  const prepared = layers.map((layer) => {
    if (
      !/^[a-f0-9]{32}$/.test(layer.id) ||
      ids.has(layer.id) ||
      typeof layer.name !== 'string' ||
      !layer.name.trim() ||
      layer.name.length > 120 ||
      typeof layer.visible !== 'boolean' ||
      typeof layer.locked !== 'boolean' ||
      !Number.isFinite(layer.opacity) ||
      layer.opacity < 0 ||
      layer.opacity > 1 ||
      !blends.has(layer.blend) ||
      !(layer.pixels instanceof Uint8ClampedArray) ||
      layer.pixels.length !== width * height * 4
    )
      throw new TypeError('Invalid shared raster layer.');
    ids.add(layer.id);
    const item = newLayer(layer.name, width, height);
    const context = item.canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D context is unavailable.');
    context.putImageData(new ImageData(new Uint8ClampedArray(layer.pixels), width, height), 0, 0);
    return {
      ...item,
      layerKey: layer.id,
      sharedAsset: layer.asset,
      sharedOrder: layer.order,
      name: layer.name,
      visible: layer.visible,
      locked: layer.locked,
      opacity: layer.opacity,
      blend: layer.blend,
      ...sources.apply(layer, item.canvas),
    };
  });
  if (layers.length * width * height + sources.pixels > 32_000_000)
    throw new RangeError('Shared retained originals exceed the document pixel limit.');
  return { width, height, layers: prepared, activeId: prepared.at(-1)!.id, revision: Symbol() };
}
