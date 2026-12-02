import { upscalePlan } from './upscale-plan.js';
import { extendTransparentRgb, sampleUpscaleAlpha } from './upscale-alpha.js';

export async function upscaleTiles(rgba, w, h, scale, tile, pad, infer, progress) {
  const { width, height } = upscalePlan(w, h, scale);
  const result = new Uint8ClampedArray(width * height * 4);
  const opaque = extendTransparentRgb(rgba, w, h);
  const total = Math.ceil(w / tile) * Math.ceil(h / tile);
  let done = 0;
  const down = 4 / scale;
  for (let y = 0; y < h; y += tile)
    for (let x = 0; x < w; x += tile) {
      const right = Math.min(w, x + tile),
        bottom = Math.min(h, y + tile);
      const left = Math.max(0, x - pad),
        top = Math.max(0, y - pad);
      const tw = Math.min(w, right + pad) - left,
        th = Math.min(h, bottom + pad) - top;
      const plane = tw * th;
      const input = new Float32Array(plane * 3);
      for (let yy = 0; yy < th; yy++)
        for (let xx = 0; xx < tw; xx++) {
          const p = yy * tw + xx,
            q = ((top + yy) * w + left + xx) * 4;
          for (let k = 0; k < 3; k++) input[k * plane + p] = rgba[q + k] / 255;
        }
      const prediction = await infer(input, tw, th);
      try {
        const ow = tw * 4,
          oh = th * 4,
          outPlane = ow * oh;
        if (prediction.dims.join(',') !== [1, 3, oh, ow].join(',') || prediction.data.length !== outPlane * 3)
          throw new Error('Unexpected neural model output dimensions.');
        // Discard padded borders. At 2×, area-average the native 4× output.
        for (let yy = y * scale; yy < bottom * scale; yy++)
          for (let xx = x * scale; xx < right * scale; xx++) {
            const sy = (yy - top * scale) * down,
              sx = (xx - left * scale) * down;
            const q = (yy * width + xx) * 4;
            for (let k = 0; k < 3; k++) {
              let sum = 0;
              for (let dy = 0; dy < down; dy++)
                for (let dx = 0; dx < down; dx++)
                  sum += Math.max(0, Math.min(1, prediction.data[k * outPlane + (sy + dy) * ow + sx + dx]));
              result[q + k] = (sum * 255) / (down * down);
            }
            result[q + 3] = opaque ? 255 : sampleUpscaleAlpha(rgba, w, h, xx, yy, scale);
          }
      } finally {
        prediction.dispose?.();
      }
      progress(++done, total);
    }
  return { width, height, pixels: result };
}
