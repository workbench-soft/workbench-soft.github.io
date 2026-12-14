type RGBA = readonly [number, number, number, number];
export const width = 64;
export const height = 32;
export const colors = (x: number): RGBA => (x < 24 ? [255, 0, 0, 255] : [0, 0, 255, 255]);

export function testRaster(pixel: (x: number, y: number) => RGBA = colors) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) data.set(pixel(x, y), (y * width + x) * 4);
  let writes = 0;
  let maxRead = 0;
  return {
    canvas: { width, height },
    data,
    get writes() {
      return writes;
    },
    get maxRead() {
      return maxRead;
    },
    at(x: number, y: number) {
      return Array.from(data.slice((y * width + x) * 4, (y * width + x) * 4 + 4));
    },
    getImageData(x: number, y: number, w: number, h: number) {
      if (x < 0 || y < 0 || x + w > width || y + h > height) throw new Error('Read outside raster.');
      maxRead = Math.max(maxRead, w * h);
      const patch = new Uint8ClampedArray(w * h * 4);
      for (let row = 0; row < h; row++) {
        const offset = ((y + row) * width + x) * 4;
        patch.set(data.subarray(offset, offset + w * 4), row * w * 4);
      }
      return { data: patch, width: w, height: h };
    },
    putImageData(patch: { data: Uint8ClampedArray; width: number; height: number }, x: number, y: number) {
      writes++;
      for (let row = 0; row < patch.height; row++) {
        const offset = row * patch.width * 4;
        data.set(patch.data.subarray(offset, offset + patch.width * 4), ((y + row) * width + x) * 4);
      }
    },
  };
}
