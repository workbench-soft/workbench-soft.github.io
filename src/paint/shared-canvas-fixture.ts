import { vi } from 'vitest';
import type { ShareableLayer } from './engine/shared-source-capture';

export function sharedCanvas(width = 2, height = 1, bytes = new Uint8ClampedArray(width * height * 4)) {
  const value = { width, height, bytes: new Uint8ClampedArray(bytes) };
  const read = vi.fn((x = 0, y = 0, w = value.width, h = value.height) => {
    const data = new Uint8ClampedArray(w * h * 4);
    for (let row = 0; row < h; row++)
      for (let column = 0; column < w; column++) {
        const offset = ((y + row) * value.width + x + column) * 4;
        data.set(value.bytes.subarray(offset, offset + 4), (row * w + column) * 4);
      }
    return { data, width: w, height: h };
  });
  const write = vi.fn((image: ImageData) => {
    value.bytes = new Uint8ClampedArray(image.data);
  });
  const canvas = Object.assign(value, { getContext: () => ({ getImageData: read, putImageData: write }) });
  return { canvas: canvas as unknown as HTMLCanvasElement, read, write, pixels: () => value.bytes };
}

export function sharedCanvasLayer(key = 'a', order = 0): ShareableLayer {
  return {
    layerKey: key.repeat(32),
    sharedOrder: order,
    name: key,
    visible: true,
    locked: false,
    opacity: 1,
    blend: 'source-over',
    canvas: sharedCanvas().canvas,
  };
}

export function stubSharedImageData() {
  vi.stubGlobal(
    'ImageData',
    class {
      constructor(
        public data: Uint8ClampedArray,
        public width: number,
        public height: number,
      ) {}
    },
  );
}
