// Generated from src/paint/engine/layer-rename.ts. Do not edit directly.
import { requestPaintView } from './paint-port-registry.js';

export function normalizeLayerName(value) {
  return typeof value === 'string' ? value.trim().slice(0, 120) : '';
}

export function requestLayerName(target, name, complete, fallback = (value) => prompt('Layer name', value)) {
  if (!requestPaintView(target, 'rename-layer', { name, complete })) complete(fallback(name));
}
