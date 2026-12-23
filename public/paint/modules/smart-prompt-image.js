// Generated from src/paint/engine/smart-prompt-image.ts. Do not edit directly.
export function requireFrame(rgba, w, h) {
  if (!rgba || rgba.length !== w * h * 4) throw new Error('Image data unavailable. Please retry.');
  return rgba;
}
export function opaqueRgb(rgba, w, h) {
  const rgb = new Uint8Array(w * h * 3);
  for (let i = 0; i < w * h; i++) {
    const a = rgba[i * 4 + 3] / 255;
    for (let c = 0; c < 3; c++) rgb[i * 3 + c] = Math.round(rgba[i * 4 + c] * a + 127 * (1 - a));
  }
  return rgb;
}
