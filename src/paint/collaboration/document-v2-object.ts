import type { LayerObject, LayerText, OriginalRaster } from './document-v2-types';

export function v2Object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('Invalid shared object.');
  return value as Record<string, unknown>;
}
export function v2Keys(value: Record<string, unknown>, keys: readonly string[]) {
  if (Object.keys(value).some((key) => !keys.includes(key))) throw new TypeError('Unsupported shared object field.');
}
export const v2Hash = (value: unknown): value is string => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
export const v2Uuid = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(value);
export const v2Number = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= 1e8;
function matrix(value: unknown, length: number) {
  if (!Array.isArray(value) || value.length !== length || !value.every(v2Number))
    throw new TypeError('Invalid object transform.');
  return [...value];
}
function text(value: unknown): LayerText {
  const item = v2Object(value);
  v2Keys(item, ['value', 'font', 'color', 'x', 'y', 'sx', 'sy', 'size', 'matrix', 'bold', 'italic']);
  if (
    typeof item.value !== 'string' ||
    item.value.length > 4000 ||
    typeof item.font !== 'string' ||
    item.font.length > 200 ||
    typeof item.color !== 'string' ||
    !/^#[a-f0-9]{6}$/i.test(item.color) ||
    !['x', 'y', 'sx', 'sy', 'size'].every((key) => v2Number(item[key])) ||
    (item.sx as number) <= 0 ||
    (item.sy as number) <= 0 ||
    (item.size as number) <= 0 ||
    (item.size as number) > 2048
  )
    throw new TypeError('Invalid editable text.');
  for (const key of ['bold', 'italic'])
    if (item[key] !== undefined && typeof item[key] !== 'boolean') throw new TypeError('Invalid editable text style.');
  if (item.matrix !== undefined) matrix(item.matrix, 4);
  return structuredClone(item) as LayerText;
}
function original(value: unknown): OriginalRaster {
  const item = v2Object(value);
  v2Keys(item, ['asset', 'width', 'height', 'bounds', 'matrix']);
  const { width, height } = item;
  const bounds = v2Object(item.bounds);
  v2Keys(bounds, ['x', 'y', 'w', 'h']);
  if (
    !v2Hash(item.asset) ||
    !Number.isSafeInteger(width) ||
    !Number.isSafeInteger(height) ||
    (width as number) < 1 ||
    (height as number) < 1 ||
    (width as number) > 8192 ||
    (height as number) > 8192 ||
    (width as number) * (height as number) > 8_000_000 ||
    !['x', 'y', 'w', 'h'].every((key) => v2Number(bounds[key])) ||
    (bounds.x as number) < 0 ||
    (bounds.y as number) < 0 ||
    (bounds.w as number) <= 0 ||
    (bounds.h as number) <= 0 ||
    (bounds.x as number) + (bounds.w as number) > (width as number) ||
    (bounds.y as number) + (bounds.h as number) > (height as number)
  )
    throw new TypeError('Invalid retained original raster.');
  matrix(item.matrix, 6);
  return structuredClone(item) as OriginalRaster;
}
export function validateLayerObject(value: unknown): LayerObject | null {
  if (value === null) return null;
  const item = v2Object(value);
  v2Keys(item, ['text', 'objectLayer', 'objectSourceKey', 'objectOrigin', 'originalRaster']);
  if (item.objectLayer !== undefined && typeof item.objectLayer !== 'boolean')
    throw new TypeError('Invalid object layer.');
  for (const key of ['objectSourceKey', 'objectOrigin'])
    if (item[key] !== undefined && (typeof item[key] !== 'string' || (item[key] as string).length > 128))
      throw new TypeError('Invalid object identity.');
  const result = structuredClone(item) as LayerObject;
  if (item.text !== undefined) result.text = item.text === null ? null : text(item.text);
  if (item.originalRaster !== undefined) result.originalRaster = original(item.originalRaster);
  return result;
}
