export function pixelBounds(canvas) {
  const w = canvas.width,
    h = canvas.height,
    data = canvas.getContext('2d').getImageData(0, 0, w, h).data;
  let left = w,
    right = -1,
    top = h,
    bottom = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!data[(y * w + x) * 4 + 3]) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  return right < left ? null : { x: left, y: top, w: right - left + 1, h: bottom - top + 1 };
}

export function createLayerBoundsCache(read = pixelBounds) {
  const cache = new WeakMap();
  return {
    get(canvas) {
      if (!cache.has(canvas)) cache.set(canvas, read(canvas));
      return cache.get(canvas);
    },
    invalidate(canvas) {
      cache.delete(canvas);
    },
  };
}
