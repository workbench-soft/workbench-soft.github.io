export const srgbToLinear = Float64Array.from({ length: 256 }, (_, value) => {
  const channel = value / 255;
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
});

function encodeSrgb8(value: number) {
  const x = Math.max(0, Math.min(1, value));
  return Math.round(255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055));
}

const srgbBuckets = 4096;
const srgbBucketEdges = Uint8Array.from({ length: srgbBuckets + 1 }, (_, index) => encodeSrgb8(index / srgbBuckets));

export function linearToSrgb8(value: number) {
  if (!(value > 0 && value < 1)) return encodeSrgb8(value);
  const index = Math.floor(value * srgbBuckets);
  const low = srgbBucketEdges[index];
  // The rounded transfer is monotone. Equal endpoints prove the byte throughout the bucket.
  return low === srgbBucketEdges[index + 1] ? low : encodeSrgb8(value);
}

export function luminance(red: number, green: number, blue: number) {
  return red * 0.2126 + green * 0.7152 + blue * 0.0722;
}

export function smoothstep(low: number, high: number, value: number) {
  const t = Math.max(0, Math.min(1, (value - low) / (high - low)));
  return t * t * (3 - 2 * t);
}

export function clamp(value: number, low: number, high: number) {
  return Math.max(low, Math.min(high, value));
}
