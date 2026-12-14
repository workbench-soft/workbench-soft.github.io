type RGBA = readonly [number, number, number, number];
export const width = 192;
export const height = 96;
export const gradient = (x: number, y: number): RGBA => [x, y, 255 - x, (x + y) % 7 ? 255 : 100];

export function sourceRaster(pixel = gradient, w = width, h = height) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) data.set(pixel(x, y), (y * w + x) * 4);
  }
  let maxRead = 0;
  return {
    canvas: { width: w, height: h },
    data,
    get maxRead() {
      return maxRead;
    },
    getImageData(x: number, y: number, rw: number, rh: number) {
      if (x < 0 || y < 0 || x + rw > w || y + rh > h) throw new Error('Read outside source.');
      maxRead = Math.max(maxRead, rw * rh);
      const pixels = new Uint8ClampedArray(rw * rh * 4);
      for (let row = 0; row < rh; row++) {
        const offset = ((row + y) * w + x) * 4;
        pixels.set(data.subarray(offset, offset + rw * 4), row * rw * 4);
      }
      return { data: pixels, width: rw };
    },
  };
}
