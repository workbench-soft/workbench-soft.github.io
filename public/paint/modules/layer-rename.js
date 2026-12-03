import { requestPaintView } from './paint-port-registry.js';

export function normalizeLayerName(value) {
  return typeof value === 'string' ? value.trim().slice(0, 120) : '';
}

// A mounted UI can claim the request; the standalone launcher keeps its native fallback.
export function requestLayerName(target, name, complete, fallback = (value) => prompt('Layer name', value)) {
  if (!requestPaintView(target, 'rename-layer', { name, complete })) complete(fallback(name));
}
