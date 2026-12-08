import { requestPaintView } from './paint-port-registry.js';

export function normalizeLayerName(value: unknown) {
  return typeof value === 'string' ? value.trim().slice(0, 120) : '';
}

// A mounted UI can claim the request; the standalone launcher keeps its native fallback.
export function requestLayerName(
  target: EventTarget,
  name: string,
  complete: (name: string | null) => void,
  fallback = (value: string): string | null => prompt('Layer name', value),
) {
  if (!requestPaintView(target, 'rename-layer', { name, complete })) complete(fallback(name));
}
