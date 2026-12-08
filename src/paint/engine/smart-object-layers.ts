import { layerAtPoint } from './layer-transform.js';
import type {
  ObjectBounds,
  ObjectIdentity,
  ObjectLayer,
  ObjectMetadata,
  SourceLayer,
} from './smart-object-layer-types.js';

// Older Paint versions named automatically extracted layers "... selection".
export function isObjectLayer(layer: ObjectIdentity | null | undefined) {
  return Boolean(layer && (layer.objectLayer ?? (layer.name || '').endsWith(' selection')));
}

export function objectAtPoint<T extends ObjectLayer>(
  layers: readonly T[],
  x: number,
  y: number,
  getBounds?: (canvas: HTMLCanvasElement) => ObjectBounds | null | undefined,
) {
  const hit = layerAtPoint(layers, x, y);
  if (isObjectLayer(hit)) return hit;
  if (!getBounds) return null;
  // The same small snap radius as fast recognition makes thin strokes easy to pick.
  // Never select an object hidden beneath the topmost opaque layer at this point.
  const stop = hit ? layers.indexOf(hit) : -1;
  let closest: T | null = null;
  let distance = Infinity;
  for (let i = layers.length - 1; i > stop; i--) {
    const layer = layers[i];
    if (!isObjectLayer(layer) || !layer.visible || layer.opacity <= 0) continue;
    const { width, height } = layer.canvas;
    const radius = Math.max(6, Math.min(32, Math.round(Math.min(width, height) * 0.04)));
    const bounds = getBounds(layer.canvas);
    if (
      !bounds ||
      x < bounds.x - radius ||
      y < bounds.y - radius ||
      x > bounds.x + bounds.w + radius ||
      y > bounds.y + bounds.h + radius
    )
      continue;
    const near = nearbyInk(layer.canvas, x, y, radius);
    if (near < distance) {
      closest = layer;
      distance = near;
    }
  }
  return closest;
}

function nearbyInk(canvas: HTMLCanvasElement, x: number, y: number, radius: number) {
  const left = Math.max(0, Math.floor(x) - radius);
  const top = Math.max(0, Math.floor(y) - radius);
  const w = Math.min(canvas.width, Math.ceil(x) + radius + 1) - left;
  const h = Math.min(canvas.height, Math.ceil(y) + radius + 1) - top;
  if (w <= 0 || h <= 0) return Infinity;
  const data = canvas.getContext('2d')!.getImageData(left, top, w, h).data;
  let best = Infinity;
  for (let i = 0; i < w * h; i++) {
    if (!data[i * 4 + 3]) continue;
    const distance = (left + (i % w) - x) ** 2 + (top + Math.floor(i / w) - y) ** 2;
    if (distance <= radius ** 2) best = Math.min(best, distance);
  }
  return best;
}

export function sourceForObject<T extends SourceLayer>(layers: readonly T[], object: T | null | undefined) {
  if (!isObjectLayer(object)) return null;
  if (object!.objectOrigin) {
    const source = layers.find((layer) => layer.objectSourceKey === object!.objectOrigin && layer.id !== object!.id);
    return source?.visible ? source : null;
  }
  const index = layers.findIndex((layer) => layer.id === object!.id);
  // Legacy projects have no persisted origin key. Prefer the closest base below.
  for (let i = index - 1; i >= 0; i--) {
    const layer = layers[i];
    if (layer.visible && !isObjectLayer(layer)) return layer;
  }
  return null;
}

export function objectMetadata(layer: ObjectIdentity): ObjectMetadata {
  const metadata: ObjectMetadata = {};
  if (typeof layer.objectLayer === 'boolean') metadata.objectLayer = layer.objectLayer;
  else if (isObjectLayer(layer)) metadata.objectLayer = true;
  for (const key of ['objectSourceKey', 'objectOrigin'] as const) {
    if (typeof layer[key] === 'string' && layer[key].length <= 128) metadata[key] = layer[key];
  }
  return metadata;
}
