import { createRegionPatch } from './collaboration-region.js';
import { registerPaintPort } from './paint-port-registry.js';

// Only completed local raster edits are published. No subscriber means no pixel reads.
export function publishRasterCommits(target, reportError) {
  const listeners = new Set();
  registerPaintPort(target, 'raster-commits', {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  });

  return function commit(kind, before, after, region) {
    if (!listeners.size || !region?.w || !region.h || !before || !after) return;
    try {
      const { x, y, w, h } = region;
      const patch = createRegionPatch(
        before.canvas.getContext('2d').getImageData(x, y, w, h).data,
        after.canvas.getContext('2d').getImageData(x, y, w, h).data,
        after.canvas.width,
        after.canvas.height,
        region,
      );
      if (!patch.runs.length) return;
      for (const listener of listeners) {
        try {
          listener({
            kind,
            layerId: after.id,
            layerKey: after.layerKey,
            rasterizedText: Boolean(before.text),
            patch: { ...patch, runs: patch.runs.map((run) => ({ ...run, rgba: new Uint8Array(run.rgba) })) },
          });
        } catch (error) {
          reportError(error);
        }
      }
    } catch (error) {
      reportError(error);
    }
  };
}
