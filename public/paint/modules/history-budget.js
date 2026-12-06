// Keep the longest recent suffix within the pixel budget. Shared copy-on-write
// canvases count once, and the newest undo state is always retained.
/**
 * @template {{ width: number, height: number }} C
 * @param {{ layers: readonly { canvas: C }[] }[]} history
 * @param {readonly { canvas: C }[]} layers
 * @param {number} [limit] @param {number} [budget]
 * @param {(canvas: C) => (C | null | undefined)} [retained]
 */
export function trimHistory(history, layers, limit = 25, budget = 96 * 1024 * 1024, retained = () => null) {
  const canvases = (items) => items.flatMap(({ canvas }) => [canvas, retained(canvas)].filter(Boolean));
  const seen = new Set(canvases(layers));
  let bytes = 0;
  let start = history.length;
  for (let i = history.length - 1; i >= Math.max(0, history.length - Math.max(1, limit)); i--) {
    for (const canvas of canvases(history[i].layers)) {
      if (seen.has(canvas)) continue;
      seen.add(canvas);
      bytes += canvas.width * canvas.height * 4;
    }
    if (bytes > budget && start !== history.length) break;
    start = i;
  }
  if (start > 0) history.splice(0, start);
}
