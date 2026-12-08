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
  // Zero-copy word views compare all four RGBA bytes, including alpha.
  if (a.length !== b.length) return false;
  if (((a.byteOffset | b.byteOffset | a.byteLength) & 3) === 0) {
    const left = new Uint32Array(a.buffer, a.byteOffset, a.length / 4);
    const right = new Uint32Array(b.buffer, b.byteOffset, b.length / 4);
    for (let i = 0; i < left.length; i++) if (left[i] !== right[i]) return false;
    return true;
  }
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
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
