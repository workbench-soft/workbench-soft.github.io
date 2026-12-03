// Illustrated line art often consists of disconnected strokes of the same ink.
// Locate the vertical artwork band, separated from neighboring captions by blank rows.
export function illustrationBand(parts, ids, radius, w, h) {
  const usable = parts.filter((p) => p.area >= 3 && p.area < w * h * 0.45);
  const chosen = usable.filter((p) => ids.has(p.id));
  if (!chosen.length) return null;
  const rows = usable
    .filter((p) => ids.has(p.id) || p.area >= Math.max(5, radius / 2))
    .sort((a, b) => a.top - b.top);
  const gap = Math.max(3, Math.round(radius * 0.35));
  const bands = [];
  for (const p of rows) {
    let band = bands.at(-1);
    if (!band || p.top > band.bottom + gap) {
      band = { top: p.top, bottom: p.bottom, left: p.left, right: p.right, parts: [] };
      bands.push(band);
    }
    band.bottom = Math.max(band.bottom, p.bottom);
    band.left = Math.min(band.left, p.left);
    band.right = Math.max(band.right, p.right);
    band.parts.push(p);
  }
  const band = bands.find((b) => b.parts.some((p) => ids.has(p.id)));
  if (!band) return null;
  const height = band.bottom - band.top + 1;
  const width = band.right - band.left + 1;
  // Keep the original text grouping for short horizontal bands.
  if (height < radius * 3 || width < radius * 2 || height < width * 0.48) return null;
  if (height > h * 0.85 || width > w * 0.98) return null;
  // Include small details inside this band, but never connect across a blank caption gap.
  band.parts = usable.filter((p) => p.top >= band.top && p.bottom <= band.bottom);
  return band;
}

export function extendIllustration(bits, rgba, w, h, band, sample) {
  const { ink, bg } = sample;
  const vector = ink.slice(0, 3).map((v, c) => v - bg[c]);
  const norm = vector.reduce((sum, v) => sum + v * v, 0);
  if (norm < 144) return;
  const mean = vector.reduce((sum, v) => sum + v, 0) / 3;
  const chroma = vector.map((v) => v - mean);
  const chromaNorm = chroma.reduce((sum, v) => sum + v * v, 0);
  const pad = Math.max(2, Math.round(sample.radius * 0.35));
  const left = Math.max(0, band.left - pad);
  const right = Math.min(w - 1, band.right + pad);
  const top = Math.max(0, band.top - pad);
  const bottom = Math.min(h - 1, band.bottom + pad);
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      const p = y * w + x;
      if (bits[p] || rgba[p * 4 + 3] < 16) continue;
      const i = p * 4;
      let dot = 0;
      let colorDot = 0;
      for (let c = 0; c < 3; c++) {
        const delta = rgba[i + c] - bg[c];
        dot += delta * vector[c];
        colorDot += delta * chroma[c];
      }
      const alpha = dot / norm;
      if (alpha < 0.09 || alpha > 1.3) continue;
      // Reject neutral texture when the artwork ink has a distinctive hue.
      if (chromaNorm > 400 && colorDot / chromaNorm < 0.07) continue;
      let error = 0;
      for (let c = 0; c < 3; c++) {
        error = Math.max(error, Math.abs(rgba[i + c] - bg[c] - alpha * vector[c]));
      }
      if (error <= Math.max(8, Math.sqrt(norm) * 0.08)) bits[p] = 255;
    }
  }
}
