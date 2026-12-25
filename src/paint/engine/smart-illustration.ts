import type { InkBand, InkRegion } from './smart-ink-types.js';

// Illustrated line art often consists of disconnected strokes of the same ink.
// Locate the vertical artwork band, separated from neighboring captions by blank rows.
export function illustrationBand(
  parts: readonly InkRegion[],
  ids: ReadonlySet<number>,
  radius: number,
  w: number,
  h: number,
) {
  const usable = parts.filter((p) => p.area >= 3 && p.area < w * h * 0.45);
  const seed = usable.reduce<InkRegion | null>(
    (best, p) => (ids.has(p.id) && (!best || p.near < best.near) ? p : best),
    null,
  );
  if (!seed) return null;
  const rows = usable.filter((p) => ids.has(p.id) || p.area >= Math.max(5, radius / 2)).sort((a, b) => a.top - b.top);
  const gap = Math.max(3, Math.round(radius * 0.35));
  const bands: InkBand[] = [];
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
  const vertical = bands.find((b) => b.parts.some((p) => p.id === seed.id));
  if (!vertical) return null;
  const band = horizontalIsland(vertical, seed.id, radius);
  if (!band || isTextRow(vertical, band, ids, h)) return null;
  const height = band.bottom - band.top + 1;
  const width = band.right - band.left + 1;
  // Keep the original text grouping for short horizontal bands.
  if (height < radius * 3 || width < radius * 2 || height < width * 0.48) return null;
  if (height > h * 0.85 || width > w * 0.98) return null;
  // Include small details inside this band, but never connect across a blank caption gap.
  band.parts = usable.filter(
    (p) => p.top >= band.top && p.bottom <= band.bottom && p.left >= band.left && p.right <= band.right,
  );
  return band;
}

/** A wide, short group of glyphs keeps the word grouping, unless a long stroke of a drawing crosses its rows. */
function isTextRow(vertical: InkBand, island: InkBand, ids: ReadonlySet<number>, h: number) {
  const grouped = vertical.parts.filter((p) => ids.has(p.id));
  const left = Math.min(...grouped.map((p) => p.left));
  const right = Math.max(...grouped.map((p) => p.right));
  const top = Math.min(...grouped.map((p) => p.top));
  const bottom = Math.max(...grouped.map((p) => p.bottom));
  const width = right - left + 1;
  const height = bottom - top + 1;
  if (height > h * 0.45 || height >= width * 0.48) return false;
  // A glyph of the next line is not that wide, and a frame around the text holds all of it.
  return !island.parts.some((p) => {
    const frame = p.left <= left && p.right >= right && p.top <= top && p.bottom >= bottom;
    return !ids.has(p.id) && !frame && p.right - p.left + 1 > width / 2 && p.bottom - p.top + 1 > height / 2;
  });
}

function horizontalIsland(band: InkBand, seedId: number, radius: number) {
  const gap = Math.max(radius, Math.round((band.bottom - band.top) * 0.16));
  const islands: InkBand[] = [];
  for (const p of band.parts.slice().sort((a, b) => a.left - b.left)) {
    let island = islands.at(-1);
    if (!island || p.left > island.right + gap) {
      island = { left: p.left, right: p.right, top: p.top, bottom: p.bottom, parts: [] };
      islands.push(island);
    }
    island.right = Math.max(island.right, p.right);
    island.top = Math.min(island.top, p.top);
    island.bottom = Math.max(island.bottom, p.bottom);
    island.parts.push(p);
  }
  return islands.find((island) => island.parts.some((p) => p.id === seedId));
}
