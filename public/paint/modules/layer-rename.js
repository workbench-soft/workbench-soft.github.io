export function normalizeLayerName(value) {
  return typeof value === 'string' ? value.trim().slice(0, 120) : '';
}

// A mounted UI can claim the request; the standalone launcher keeps its native fallback.
export function requestLayerName(target, name, complete, fallback = (value) => prompt('Layer name', value)) {
  const event = new CustomEvent('paint:rename-layer', {
    cancelable: true,
    detail: { name, complete },
  });
  if (target.dispatchEvent(event)) complete(fallback(name));
}
