import { clamp } from './color-correction-space.js';

export const wrapHue = (hue: number) => ((hue % 360) + 360) % 360;

export function encodeSrgb(value: number): number {
  const x = clamp(value, 0, 1);
  return x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055;
}

export function decodeSrgb(value: number): number {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

// Shared caller-owned scratch triples avoid per-pixel objects and quantization.
export function rgbToHsl(rgb: Float64Array, hsl: Float64Array) {
  const r = encodeSrgb(rgb[0]),
    g = encodeSrgb(rgb[1]),
    b = encodeSrgb(rgb[2]);
  const hi = Math.max(r, g, b),
    lo = Math.min(r, g, b),
    chroma = hi - lo,
    light = (hi + lo) / 2;
  hsl[2] = light;
  if (chroma <= 1e-12) {
    hsl[0] = hsl[1] = 0;
    return;
  }
  const hue = hi === r ? (g - b) / chroma : hi === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4;
  hsl[0] = wrapHue(hue * 60);
  hsl[1] = clamp(chroma / (1 - Math.abs(2 * light - 1)), 0, 1);
}

function hueChannel(hue: number, saturation: number, lightness: number, offset: number) {
  const k = (((hue / 30 + offset) % 12) + 12) % 12;
  const a = saturation * Math.min(lightness, 1 - lightness);
  return lightness - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
}

export function hslToRgb(hsl: Float64Array, rgb: Float64Array) {
  const hue = wrapHue(hsl[0]),
    saturation = clamp(hsl[1], 0, 1),
    light = clamp(hsl[2], 0, 1);
  rgb[0] = decodeSrgb(hueChannel(hue, saturation, light, 0));
  rgb[1] = decodeSrgb(hueChannel(hue, saturation, light, 8));
  rgb[2] = decodeSrgb(hueChannel(hue, saturation, light, 4));
}
