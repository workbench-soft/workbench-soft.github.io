export type InpaintPreviewBounds = { left: number; top: number; width: number; height: number };

export function sampleInpaintPreview(source: ImageData, bounds: InpaintPreviewBounds) {
  const scale = Math.min(1, 384 / Math.max(bounds.width, bounds.height));
  const width = Math.max(1, Math.round(bounds.width * scale));
  const height = Math.max(1, Math.round(bounds.height * scale));
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    const row = bounds.top + Math.floor(((y + 0.5) * bounds.height) / height);
    for (let x = 0; x < width; x++) {
      const column = bounds.left + Math.floor(((x + 0.5) * bounds.width) / width);
      const from = (row * source.width + column) * 4;
      const to = (y * width + x) * 4;
      for (let channel = 0; channel < 4; channel++) data[to + channel] = source.data[from + channel];
    }
  }
  return { data, width, height };
}
