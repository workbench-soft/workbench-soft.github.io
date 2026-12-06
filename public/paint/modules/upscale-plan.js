// Generated from src/paint/engine/upscale-plan.ts. Do not edit directly.
export function upscalePlan(w, h, scale) {
  if (![2, 4].includes(scale) || !Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1)
    throw new Error('Invalid upscale dimensions.');
  const width = w * scale,
    height = h * scale;
  if (width > 8192 || height > 8192 || width * height > 24000000)
    throw new Error('Choose a smaller image or 2×. AI export supports up to 24 megapixels and 8192 px per side.');
  return { width, height };
}
