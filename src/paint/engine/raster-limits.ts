export const standardRasterPixels = 8_000_000;
export const localPhotoPixels = 50_000_000;
export const localPhotoLayerPixels = 100_000_000;

export function rasterSideLimit(maxPixels: number) {
  return maxPixels > standardRasterPixels ? 16384 : 8192;
}

export function validRasterSize(width: number, height: number, maxPixels: number) {
  const side = rasterSideLimit(maxPixels);
  return (
    Number.isSafeInteger(width) &&
    Number.isSafeInteger(height) &&
    width >= 1 &&
    height >= 1 &&
    width <= side &&
    height <= side &&
    width * height <= maxPixels
  );
}

export function rasterLimitText(maxPixels: number) {
  return `${maxPixels / 1_000_000} megapixels and ${rasterSideLimit(maxPixels)} px per side`;
}

export function projectPngByteLimit(width: unknown, height: unknown) {
  if (
    typeof width === 'number' &&
    typeof height === 'number' &&
    validRasterSize(width, height, localPhotoPixels) &&
    width * height > standardRasterPixels
  )
    return 256 * 1024 * 1024;
  return 64 * 1024 * 1024;
}

export function recoveryRasterByteBudget(maxPixels: number) {
  return (maxPixels > standardRasterPixels ? 768 : 384) * 1024 * 1024;
}
