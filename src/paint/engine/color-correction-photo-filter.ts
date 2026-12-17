import type { PhotoStyle } from './color-correction-advanced-types.js';
import { clamp, luminance } from './color-correction-space.js';

export const detailRadius = 3;

export function photoFilter(
  src: Uint8ClampedArray,
  width: number,
  style: PhotoStyle,
  mask?: Uint8Array | Uint8ClampedArray,
) {
  const { mode, scene, amount } = style;
  const night = scene === 4,
    film = mode === 3,
    hdr = mode === 4;
  const height = src.length / 4 / width;
  const light = new Float32Array(src.length / 4);
  for (let p = 0; p < light.length; p++) {
    const i = p * 4;
    light[p] = (src[i] + 2 * src[i + 1] + src[i + 2]) / 1020;
  }
  // Neighbor weights drop across strong edges and selection boundaries.
  function surround(p: number, r: number) {
    const x = p % width,
      y = Math.floor(p / width),
      v = light[p];
    let sum = 0,
      total = 0;
    for (let dy = -r; dy <= r; dy += r)
      for (let dx = -r; dx <= r; dx += r) {
        if (x + dx < 0 || x + dx >= width || y + dy < 0 || y + dy >= height) continue;
        const j = p + dy * width + dx;
        const delta = light[j] - v;
        const w = (src[j * 4 + 3] * (mask?.[j] ?? 255)) / (1 + delta * delta * (r === 1 ? 350 : 35));
        sum += w * delta;
        total += w;
      }
    return total ? sum / total : 0;
  }
  return (rgb: Float64Array, p: number) => {
    const v = light[p],
      near = surround(p, 1),
      far = surround(p, detailRadius);
    const red = rgb[0],
      green = rgb[1],
      blue = rgb[2];
    const skin = red > green && green > blue && green > red * 0.29 && blue > green * 0.3;
    const l = clamp(luminance(red, green, blue), 0, 1);
    const noise = night ? 0.042 : 0.018;
    const fine = Math.abs(near) < noise ? near * (night ? 0.85 : 0.45) : -near * (skin ? 0.12 : 0.38);
    const local = fine - (far - near * 0.75) * (hdr ? 0.94 : skin ? 0.21 : 0.52);
    const veil = scene === 2 ? clamp((Math.min(red, green, blue) - 0.04) * 3, 0, 1) : 0;
    const haze = mode === 0 ? 0.12 : 0.32 + veil * 0.55;
    const curve = hdr ? (0.55 - v) * 0.85 : (v - 0.42) * haze;
    const lift = (scene === 4 ? 0.1 : scene === 1 ? 0.09 : 0) + (hdr ? 0.22 : 0);
    const gain = 1 + amount * (curve * (1 - l) + lift * (1 - v) + clamp(local * 3, -0.28, 0.28));
    const chroma = Math.max(red, green, blue) - Math.min(red, green, blue);
    const select = skin && scene !== 3 ? 0.015 : blue > red || green > red ? 0.14 : scene === 3 ? 0.13 : 0.065;
    const saturation =
      1 + amount * (film ? -0.12 : select + (mode === 2 ? 0.13 : 0) * (skin ? 0.2 : 1)) * (1 - clamp(chroma, 0, 1));
    for (let c = 0; c < 3; c++) {
      const split = film ? (1 - c) * (v - 0.45) * 0.12 * amount : 0;
      const value = (l + (rgb[c] - l) * saturation) * gain + split * l * (1 - l);
      // Roll off each channel toward its endpoint to preserve bright colors.
      const delta = value - rgb[c];
      const room = delta > 0 ? 1 - rgb[c] : rgb[c];
      rgb[c] += delta * clamp(room / (Math.abs(delta) + 0.00001), 0, 1) * 0.98;
    }
  };
}
