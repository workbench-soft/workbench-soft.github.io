// Canvas references are shared by copy-on-write snapshots. Count each unique
// historical canvas once, excluding canvases still present in the document.
export function trimHistory(history, layers, maxEntries = 25, maxBytes = 96 * 1024 * 1024) {
  const current = new Set(layers.map((l) => l.canvas));
  const refs = new Map();
  let bytes = 0;
  const cost = (canvas) => canvas.width * canvas.height * 4;
  for (const state of history) {
    for (const { canvas } of state.layers) {
      if (current.has(canvas)) continue;
      const count = refs.get(canvas) || 0;
      if (!count) bytes += cost(canvas);
      refs.set(canvas, count + 1);
    }
  }
  while (history.length > 1 && (history.length > maxEntries || bytes > maxBytes)) {
    const state = history.shift();
    for (const { canvas } of state.layers) {
      if (!refs.has(canvas)) continue;
      const count = refs.get(canvas) - 1;
      if (count) refs.set(canvas, count);
      else {
        refs.delete(canvas);
        bytes -= cost(canvas);
      }
    }
  }
}
