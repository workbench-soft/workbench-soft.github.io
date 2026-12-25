import type { ShareSource, ShareSourceObject } from '../collaboration/share-source-types';
import type { LayerText } from '../collaboration/document-v2-types';
import type { BlendMode } from '../collaboration/layer-metadata';
import type { LayerColorCorrection } from './color-correction-layer';
import type { createRasterTransformCache } from './raster-transform-source';

export type ShareableLayer = {
  layerKey: string;
  sharedOrder?: number;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
  blend: BlendMode;
  canvas: HTMLCanvasElement;
  text?: LayerText | null;
  objectLayer?: boolean;
  objectSourceKey?: string;
  objectOrigin?: string;
  colorCorrection?: LayerColorCorrection;
};
export type SharedSourceState = { width: number; height: number; layers: readonly ShareableLayer[] };
export type SharedSourceCache = Pick<ReturnType<typeof createRasterTransformCache<HTMLCanvasElement>>, 'record'>;

// Snapshot each unique retained source once. Object metadata stays separate from
// its authoritative bitmap: another browser need not have the same font installed.
export function createSharedLayerCapture(cache: SharedSourceCache) {
  const pixels = new Map<HTMLCanvasElement, Uint8ClampedArray>();
  const read = (canvas: HTMLCanvasElement) => {
    let value = pixels.get(canvas);
    if (!value) {
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas pixels are unavailable.');
      value = context.getImageData(0, 0, canvas.width, canvas.height).data;
      pixels.set(canvas, value);
    }
    return value;
  };
  return (layer: ShareableLayer, order: number) => {
    const object: ShareSourceObject = {};
    for (const key of ['text', 'objectLayer', 'objectSourceKey', 'objectOrigin'] as const)
      if (layer[key] !== undefined) Object.assign(object, { [key]: structuredClone(layer[key]) });
    const original = cache.record(layer.canvas);
    if (original)
      object.originalRaster = {
        width: original.canvas.width,
        height: original.canvas.height,
        pixels: read(original.canvas),
        bounds: { ...original.bounds },
        matrix: [...original.matrix],
      };
    return {
      id: layer.layerKey,
      order,
      name: layer.name,
      visible: layer.visible,
      locked: layer.locked,
      opacity: layer.opacity,
      blend: layer.blend,
      pixels: read(layer.canvas),
      object: Object.keys(object).length ? object : null,
    };
  };
}

export function captureSharedSource(state: SharedSourceState, cache: SharedSourceCache): ShareSource {
  const capture = createSharedLayerCapture(cache);
  return {
    width: state.width,
    height: state.height,
    layers: state.layers.map((layer, index) => capture(layer, layer.sharedOrder ?? index * 1024)),
  };
}

export function sharedSourceSummary(state: SharedSourceState, cache: SharedSourceCache) {
  const surfaces = new Set(state.layers.map((layer) => layer.canvas));
  const originals = new Set<HTMLCanvasElement>();
  for (const layer of state.layers) {
    const original = cache.record(layer.canvas)?.canvas;
    if (original) originals.add(original);
  }
  for (const canvas of originals) surfaces.add(canvas);
  return {
    bytes: [...surfaces].reduce((sum, canvas) => sum + canvas.width * canvas.height * 4, 0),
    originals: originals.size,
    textLayers: state.layers.filter((layer) => !!layer.text).length,
  };
}
