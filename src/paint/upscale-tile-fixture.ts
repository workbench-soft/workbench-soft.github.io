// Deterministic native 4× planar RGB inference, independent of neural weights.
export async function nearest4x(input: Float32Array, w: number, h: number) {
  const width = w * 4;
  const height = h * 4;
  const data = new Float32Array(width * height * 3);
  for (let channel = 0; channel < 3; channel++)
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        data[channel * width * height + y * width + x] =
          input[channel * w * h + Math.floor(y / 4) * w + Math.floor(x / 4)];
  return { data, dims: [1, 3, height, width] };
}

export function upscalePixels(width: number, height: number) {
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let pixel = 0; pixel < width * height; pixel++)
    rgba.set([pixel % 256, (pixel * 7) % 256, (pixel * 13) % 256, 255], pixel * 4);
  return rgba;
}
