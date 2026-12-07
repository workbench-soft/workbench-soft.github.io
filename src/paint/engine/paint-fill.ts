import { flood } from './flood-fill.js';

type Bounds = { x: number; y: number; w: number; h: number };

export function sampledColor(pixel: Uint8ClampedArray) {
  if (!pixel[3]) return null;
  return '#' + Array.from(pixel.slice(0, 3), (value) => value.toString(16).padStart(2, '0')).join('');
}

// Limit the temporary fill raster to matching pixels inside the selection bounds.
export function fillPatch(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  x: number,
  y: number,
  tolerance: number,
  contiguous: boolean,
  color: string,
  selection: Bounds | null = null,
  coverage: Uint8ClampedArray | null = null,
) {
  const limit = selection ?? { x: 0, y: 0, w, h };
  const allowed = selection
    ? (index: number) => {
        const col = (index % w) - limit.x;
        const row = Math.floor(index / w) - limit.y;
        return (
          col >= 0 &&
          col < limit.w &&
          row >= 0 &&
          row < limit.h &&
          (!coverage || coverage[(row * limit.w + col) * 4 + 3] > 0)
        );
      }
    : undefined;
  const bits = flood(data, w, h, x, y, tolerance, contiguous, allowed);
  let left = w;
  let top = h;
  let right = -1;
  let bottom = -1;
  for (let row = limit.y; row < limit.y + limit.h; row++) {
    for (let col = limit.x; col < limit.x + limit.w; col++) {
      if (!bits[row * w + col]) continue;
      left = Math.min(left, col);
      top = Math.min(top, row);
      right = Math.max(right, col);
      bottom = Math.max(bottom, row);
    }
  }
  if (right < left) return null;
  const bounds = { x: left, y: top, w: right - left + 1, h: bottom - top + 1 };
  const pixels = new Uint8ClampedArray(bounds.w * bounds.h * 4);
  const rgb = [1, 3, 5].map((offset) => parseInt(color.slice(offset, offset + 2), 16));
  for (let row = 0; row < bounds.h; row++) {
    for (let col = 0; col < bounds.w; col++) {
      if (!bits[(top + row) * w + left + col]) continue;
      const i = (row * bounds.w + col) * 4;
      pixels.set(rgb, i);
      pixels[i + 3] = 255;
    }
  }
  return { bounds, pixels };
}
