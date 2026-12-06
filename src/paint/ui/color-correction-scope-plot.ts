export type ScopeColor = readonly [number, number, number];
export const scopeColors = {
  luma: [232, 232, 232],
  red: [255, 128, 139],
  green: [145, 231, 158],
  blue: [125, 185, 255],
} as const;

function peak(data: Float64Array) {
  let max = 0;
  for (const value of data) max = Math.max(max, value);
  return max;
}

export function paintHistogram(ctx: CanvasRenderingContext2D, data: Float64Array, color: ScopeColor) {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = '#171717';
  ctx.fillRect(0, 0, width, height);
  const max = peak(data);
  if (!max) return;
  ctx.fillStyle = 'rgb(' + color.join(',') + ')';
  for (let i = 0; i < data.length; i++) {
    const h = (Math.log1p(data[i]) / Math.log1p(max)) * height;
    const x = (i * width) / data.length;
    ctx.fillRect(x, height - h, width / data.length, h);
  }
}

// Waveform/parade store column-major signal bins, vectorscope stores row-major screen bins.
export function paintDensity(
  ctx: CanvasRenderingContext2D,
  data: Float64Array,
  color: ScopeColor,
  vector: boolean,
) {
  const { width, height } = ctx.canvas;
  const image = ctx.createImageData(width, height);
  const max = Math.log1p(peak(data));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const value = data[vector ? y * width + x : x * height + (height - 1 - y)];
      const intensity = value && max ? 0.18 + 0.82 * (Math.log1p(value) / max) : 0;
      const i = (y * width + x) * 4;
      for (let channel = 0; channel < 3; channel++)
        image.data[i + channel] = 23 + (color[channel] - 23) * intensity;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  ctx.strokeStyle = '#757575';
  ctx.beginPath();
  if (vector) {
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
  } else {
    for (const fraction of [0.25, 0.5, 0.75]) {
      ctx.moveTo(0, height * fraction);
      ctx.lineTo(width, height * fraction);
    }
  }
  ctx.stroke();
}
