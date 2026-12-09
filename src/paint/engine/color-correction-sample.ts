export function visitCorrectionSample(
  source: Uint8ClampedArray,
  mask: Uint8Array | Uint8ClampedArray | undefined,
  visit: (offset: number, weight: number) => boolean | void,
) {
  const pixels = source.length / 4;
  const sampleCount = Math.min(pixels, 16384);
  let random = 0x9e3779b9;
  for (let sample = 0; sample < sampleCount; sample++) {
    let pixel = sample;
    if (pixels > sampleCount) {
      // Jitter one sample per disjoint stratum to avoid aliasing repeating detail or masks.
      const start = Math.floor((sample * pixels) / sampleCount);
      const end = Math.floor(((sample + 1) * pixels) / sampleCount);
      random ^= random << 13;
      random ^= random >>> 17;
      random ^= random << 5;
      pixel = start + ((random >>> 0) % (end - start));
    }
    const offset = pixel * 4;
    const weight = (source[offset + 3] / 255) * (mask ? mask[pixel] / 255 : 1);
    if (weight >= 0.01 && visit(offset, weight) === false) return false;
  }
  return true;
}
