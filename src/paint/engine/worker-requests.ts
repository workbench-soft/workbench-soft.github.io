import type { SmartPrompt } from './smart-selection-session-types.js';

export type InpaintRequest = {
  w: number;
  h: number;
  pixels: Uint8ClampedArray<ArrayBuffer>;
  coverage: Uint8ClampedArray<ArrayBuffer>;
  texture?: boolean;
  blend?: string;
};

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const isSize = (value: unknown): value is number => Number.isSafeInteger(value) && Number(value) > 0;
const isFrame = (value: unknown, w: number, h: number) =>
  value instanceof Uint8ClampedArray && value.length === w * h * 4;
const isOptional = (value: unknown, type: 'boolean' | 'string') => value === undefined || typeof value === type;

export function isInpaintRequest(data: unknown): data is InpaintRequest {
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

// A frame of the wrong length stays a recognition error, which asks for a retry.
export function isSmartPrompt(data: unknown): data is SmartPrompt {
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
