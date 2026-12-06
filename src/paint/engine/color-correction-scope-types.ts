export const scopeBins = 256;
export const scopeColumns = 128;
export const vectorBins = 128;

export type ColorScopeInput = {
  pixels: Uint8ClampedArray;
  width: number;
  height: number;
  mask?: Uint8Array | Uint8ClampedArray;
};

export function validateScopeInput(input: ColorScopeInput) {
  const { width, height, pixels, mask } = input;
  if (
    !Number.isSafeInteger(width) ||
    !Number.isSafeInteger(height) ||
    width < 1 ||
    height < 1 ||
    width * height > 8_000_000 ||
    pixels.length !== width * height * 4 ||
    (mask && mask.length !== width * height)
  )
    throw new RangeError('Invalid color scope dimensions.');
}

export function pixelCoverage(input: ColorScopeInput, pixel: number) {
  return (input.pixels[pixel * 4 + 3] / 255) * (input.mask ? input.mask[pixel] / 255 : 1);
}
