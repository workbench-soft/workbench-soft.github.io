export function strip(width: number, firstRow: number, height: number) {
  const pixels = new Uint8ClampedArray(width * height * 4);
  const mask = new Uint8Array(width * height);
  for (let i = 0; i < mask.length; i++) {
    const pixel = firstRow * width + i;
    const offset = i * 4;
    pixels[offset] = pixel % 256;
    pixels[offset + 1] = (pixel * 13) % 256;
    pixels[offset + 2] = (pixel * 37) % 256;
    pixels[offset + 3] = (pixel * 7) % 256;
    mask[i] = (pixel * 19) % 256;
  }
  return { width, height, firstRow, pixels, mask };
}
