export function aiSelectionBounds(data: Uint8ClampedArray, w: number, h: number) {
  let left = w,
    top = h,
    right = -1,
    bottom = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (data[(y * w + x) * 4 + 3]) {
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x);
        bottom = Math.max(bottom, y);
      }
  return right < 0 ? null : { left, top, width: right - left + 1, height: bottom - top + 1 };
}
export function samePixels(a: Uint8ClampedArray, b: Uint8ClampedArray) {
  return a.length === b.length && a.every((value, i) => value === b[i]);
}
export function blendMaskedPixel(
  target: Uint8ClampedArray,
  ti: number,
  generated: Uint8ClampedArray,
  gi: number,
  coverage: number,
) {
  if (!coverage) return;
  const oldAlpha = target[ti + 3] / 255,
    newAlpha = generated[gi + 3] / 255,
    a = oldAlpha * (1 - coverage) + newAlpha * coverage;
  for (let channel = 0; channel < 3; channel++)
    target[ti + channel] = a
      ? (target[ti + channel] * oldAlpha * (1 - coverage) + generated[gi + channel] * newAlpha * coverage) / a
      : 0;
  target[ti + 3] = a * 255;
}
