export const benchmarkCases = [
  { name: 'opaque-tiled', width: 768, height: 512, scale: 2, tile: 192, pad: 24, transparent: false },
  { name: 'transparent-odd-edges', width: 513, height: 385, scale: 4, tile: 192, pad: 24, transparent: true },
  { name: 'maximum-24mp-export', width: 1000, height: 1500, scale: 4, tile: 192, pad: 24, transparent: false },
];

export function benchmarkPixels({ width, height, transparent }) {
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const p = (y * width + x) * 4;
      rgba[p] = (x * 37 + y * 17) % 256;
      rgba[p + 1] = (x * 13 + y * 31) % 256;
      rgba[p + 2] = (x * 29 + y * 7) % 256;
      rgba[p + 3] = transparent ? ((x * 7 + y * 11) % 13 === 0 ? 0 : (x + y) % 5 === 0 ? 96 : 255) : 255;
    }
  return rgba;
}

// Deterministic float tensor generation. This does not run a neural model.
export function nearest4x(input, width, height) {
  const outputWidth = width * 4;
  const outputHeight = height * 4;
  const plane = width * height;
  const outputPlane = outputWidth * outputHeight;
  const data = new Float32Array(outputPlane * 3);
  for (let channel = 0; channel < 3; channel++)
    for (let y = 0; y < height; y++) {
      const row = channel * outputPlane + y * 4 * outputWidth;
      for (let x = 0; x < width; x++) {
        const value = input[channel * plane + y * width + x];
        const offset = row + x * 4;
        data[offset] = value;
        data[offset + 1] = value;
        data[offset + 2] = value;
        data[offset + 3] = value;
      }
      for (let dy = 1; dy < 4; dy++) data.copyWithin(row + dy * outputWidth, row, row + outputWidth);
    }
  return { data, dims: [1, 3, outputHeight, outputWidth], dispose() {} };
}
