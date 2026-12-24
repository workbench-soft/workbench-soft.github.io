type Frame = Uint8ClampedArray<ArrayBuffer>;

export function requireFrame(rgba: Frame | undefined, w: number, h: number): Frame {
  if (!rgba || rgba.length !== w * h * 4) throw new Error('Image data unavailable. Please retry.');
  return rgba;
}

// Composite transparent pixels over neutral gray for the RGB encoder.
export function opaqueRgb(rgba: Frame, w: number, h: number) {
  const rgb = new Uint8Array(w * h * 3);
  for (let i = 0; i < w * h; i++) {
    const a = rgba[i * 4 + 3] / 255;
    for (let c = 0; c < 3; c++) rgb[i * 3 + c] = Math.round(rgba[i * 4 + c] * a + 127 * (1 - a));
  }
  return rgb;
}
