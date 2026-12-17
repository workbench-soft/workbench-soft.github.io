export type LiquifyTile = { values: Float32Array; count: number };

// Copy only an existing tile's first changed value in the current stroke.
// Newly allocated tiles need only an absence marker to roll back.
export function createLiquifyFieldJournal(
  tiles: Map<number, LiquifyTile>,
  width: number,
  height: number,
  size: number,
) {
  const columns = Math.ceil(width / size);
  let saved: Map<number, LiquifyTile | undefined> | undefined;
  return {
    begin() {
      saved = new Map();
    },
    capture(key: number, tile: LiquifyTile | undefined) {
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
