// Generated from src/paint/engine/worker-requests.ts. Do not edit directly.
const isObject = (value) => typeof value === 'object' && value !== null;
const isSize = (value) => Number.isSafeInteger(value) && Number(value) > 0;
const isFrame = (value, w, h) => value instanceof Uint8ClampedArray && value.length === w * h * 4;
const isOptional = (value, type) => value === undefined || typeof value === type;
export function isInpaintRequest(data) {
  if (!isObject(data)) return false;
  const { w, h, pixels, coverage, texture, blend } = data;
  return (
    isSize(w) &&
    isSize(h) &&
    isFrame(pixels, w, h) &&
    isFrame(coverage, w, h) &&
    isOptional(texture, 'boolean') &&
    isOptional(blend, 'string')
  );
}
export function isSmartPrompt(data) {
  if (!isObject(data)) return false;
  const { id, key, w, h, x, y, method, rgba } = data;
  return (
    Number.isSafeInteger(id) &&
    typeof key === 'string' &&
    typeof method === 'string' &&
    isSize(w) &&
    isSize(h) &&
    Number.isFinite(x) &&
    Number.isFinite(y) &&
    (rgba === undefined || rgba instanceof Uint8ClampedArray)
  );
}
