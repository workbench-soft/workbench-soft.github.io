// Generated from src/paint/engine/liquify-field-journal.ts. Do not edit directly.
export function createLiquifyFieldJournal(tiles, width, height, size) {
  const columns = Math.ceil(width / size);
  let saved;
  return {
    begin() {
      saved = new Map();
    },
    capture(key, tile) {
      if (saved && !saved.has(key)) saved.set(key, tile && { values: tile.values.slice(), count: tile.count });
    },
    finish() {
      saved = undefined;
    },
    discard() {
      const prior = saved;
      saved = undefined;
      if (!prior) return [];
      return Array.from(prior, ([key, tile]) => {
        if (tile) tiles.set(key, tile);
        else tiles.delete(key);
        const x = (key % columns) * size;
        const y = Math.floor(key / columns) * size;
        return { x, y, w: Math.min(size, width - x), h: Math.min(size, height - y) };
      });
    },
  };
}
