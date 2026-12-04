// Generated from src/paint/engine/upscale-tile-input.ts. Do not edit directly.
export function packUpscaleTile(rgba, sourceWidth, geometry, scratch) {
  const { width, height, left, top } = geometry;
  const plane = width * height;
  const input = scratch.subarray(0, plane * 3);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      const q = ((top + y) * sourceWidth + left + x) * 4;
      for (let channel = 0; channel < 3; channel++) input[channel * plane + p] = rgba[q + channel] / 255;
    }
  return input;
}
