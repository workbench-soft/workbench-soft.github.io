import { createRegionPatch } from './collaboration-region.js';
import { registerPaintPort } from './paint-port-registry.js';
import type { DirtyRegion } from './dirty-region.js';
import type { RasterPatch } from './collaboration-raster.js';

type CommitLayer = { id: number; layerKey?: string; canvas: HTMLCanvasElement; text?: unknown };
export type RasterCommit = {
  kind: string;
  layerId: number;
  layerKey?: string;
  rasterizedText: boolean;
  patch: RasterPatch;
};
type Listener = (commit: RasterCommit) => void;

// Only completed local raster edits are published. No subscriber means no pixel reads.
export function publishRasterCommits(target: EventTarget, reportError: (error: unknown) => void) {
  const listeners = new Set<Listener>();
  registerPaintPort(target, 'raster-commits', {
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  });

  return function commit(
    kind: string,
    before: CommitLayer | null | undefined,
    after: CommitLayer | null | undefined,
    region?: DirtyRegion | null,
  ) {
    if (!listeners.size || !region?.w || !region.h || !before || !after) return;
    try {
      const { x, y, w, h } = region;
      const patch = createRegionPatch(
        before.canvas.getContext('2d')!.getImageData(x, y, w, h).data,
        after.canvas.getContext('2d')!.getImageData(x, y, w, h).data,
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
