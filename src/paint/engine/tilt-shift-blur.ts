function boxPass(
  source: Float32Array,
  target: Float32Array,
  lineLength: number,
  lines: number,
  stride: number,
  lineStride: number,
  radius: number,
) {
  const step = stride * 4;
  const diameter = radius * 2 + 1;
  const last = lineLength - 1;
  for (let line = 0; line < lines; line++) {
    const start = line * lineStride * 4;
    for (let channel = 0; channel < 4; channel++) {
      const base = start + channel;
      let sum = source[base] * (radius + 1);
      for (let offset = 1; offset <= radius; offset++) {
        sum += source[base + Math.min(offset, last) * step];
      }
      for (let offset = 0; offset < lineLength; offset++) {
        target[base + offset * step] = sum / diameter;
        const add = Math.min(last, offset + radius + 1);
        const remove = Math.max(0, offset - radius);
        sum += source[base + add * step] - source[base + remove * step];
      }
    }
  }
}

export function blurTiltShiftPixels(frame: ImageData, radius: number) {
  const { data, width, height } = frame;
  const pixels = new Float32Array(data.length);
  const scratch = new Float32Array(data.length);
  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3] / 255;
    for (let channel = 0; channel < 3; channel++) pixels[i + channel] = data[i + channel] * alpha;
    pixels[i + 3] = alpha;
  }
  for (let pass = 0; pass < 3; pass++) {
    boxPass(pixels, scratch, width, height, 1, width, radius);
    boxPass(scratch, pixels, height, width, width, 1, radius);
  }
  for (let i = 0; i < data.length; i += 4) {
    const alpha = pixels[i + 3];
    for (let channel = 0; channel < 3; channel++) data[i + channel] = alpha > 0 ? pixels[i + channel] / alpha : 0;
    data[i + 3] = alpha * 255;
  }
}
