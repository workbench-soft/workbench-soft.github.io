import { createLiquifyFieldJournal, type LiquifyTile } from './liquify-field-journal.js';

export type Vector = { x: number; y: number };
const tileSize = 64;
const clamp = (value: number, max: number) => Math.max(0, Math.min(max, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Sparse inverse map: each destination pixel records its displacement into the
// immutable original. Untouched tiles cost no storage.
export function createLiquifyField(width: number, height: number) {
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1) {
    throw new Error('Liquify requires positive raster dimensions.');
  }
  const columns = Math.ceil(width / tileSize);
  const tiles = new Map<number, LiquifyTile>();
  const journal = createLiquifyFieldJournal(tiles, width, height, tileSize);
  const tileKey = (x: number, y: number) => Math.floor(y / tileSize) * columns + Math.floor(x / tileSize);
  const index = (x: number, y: number) => ((y % tileSize) * tileSize + (x % tileSize)) * 2;

  function get(x: number, y: number): Vector {
    const tile = tiles.get(tileKey(x, y));
    const i = index(x, y);
    return { x: tile?.values[i] ?? 0, y: tile?.values[i + 1] ?? 0 };
  }

  function set(x: number, y: number, vector: Vector) {
    if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= width || y >= height) {
      return false;
    }
    if (!Number.isFinite(vector.x) || !Number.isFinite(vector.y)) return false;
    const key = tileKey(x, y);
    const i = index(x, y);
    const dx = Math.fround(Math.abs(vector.x) < 1e-6 ? 0 : vector.x);
    const dy = Math.fround(Math.abs(vector.y) < 1e-6 ? 0 : vector.y);
    let tile = tiles.get(key);
    const oldX = tile?.values[i] ?? 0;
    const oldY = tile?.values[i + 1] ?? 0;
    if (oldX === dx && oldY === dy) return false;
    journal.capture(key, tile);
    if (!tile) {
      tile = { values: new Float32Array(tileSize * tileSize * 2), count: 0 };
      tiles.set(key, tile);
    }
    if (!oldX && !oldY) tile.count++;
    if (!dx && !dy) tile.count--;
    tile.values[i] = dx;
    tile.values[i + 1] = dy;
    if (!tile.count) tiles.delete(key);
    return true;
  }

  function sourceAt(x: number, y: number): Vector {
    const px = clamp(x, width - 1);
    const py = clamp(y, height - 1);
    const x0 = Math.floor(px);
    const y0 = Math.floor(py);
    const x1 = Math.min(x0 + 1, width - 1);
    const y1 = Math.min(y0 + 1, height - 1);
    const tx = px - x0;
    const ty = py - y0;
    const a = get(x0, y0);
    const b = get(x1, y0);
    const c = get(x0, y1);
    const d = get(x1, y1);
    return {
      x: clamp(px + lerp(lerp(a.x, b.x, tx), lerp(c.x, d.x, tx), ty), width - 1),
      y: clamp(py + lerp(lerp(a.y, b.y, tx), lerp(c.y, d.y, tx), ty), height - 1),
    };
  }

  return {
    width,
    height,
    get,
    set,
    sourceAt,
    journal,
    get tileCount() {
      return tiles.size;
    },
  };
}

export type LiquifyField = ReturnType<typeof createLiquifyField>;
