import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import type { createCanvasRasterAdapter } from './canvas-raster-adapter';
import type { RasterPatch } from './shared-raster';

type RasterCommit = {
  kind: string;
  layerKey?: string;
  rasterizedText: boolean;
  patch: RasterPatch;
};

type RasterCommitPort = {
  subscribe: (listener: (commit: RasterCommit) => void) => () => void;
};

const supported = new Set(['brush', 'pencil', 'eraser', 'rect', 'ellipse', 'line', 'arrow', 'fill']);

// Explicitly attach only to an already initialized shared editor, never to a local project.
// Structural operations and text flattening must wait for P16.
export function connectRasterCommits(
  target: EventTarget,
  adapter: ReturnType<typeof createCanvasRasterAdapter>,
  onRejected: (error: unknown) => void,
) {
  let unsubscribe: (() => void) | undefined;
  const cancel = awaitPaintPort(target, 'raster-commits', (port: RasterCommitPort) => {
    unsubscribe = port.subscribe((commit) => {
      try {
        if (!supported.has(commit.kind) || commit.rasterizedText)
          throw new Error('This raster edit requires shared structural editing support.');
        if (!commit.layerKey) throw new Error('Persistent shared layer identity is missing.');
        adapter.commitPatch(commit.layerKey, commit.patch);
      } catch (error) {
        onRejected(error);
      }
    });
  });
  return () => {
    cancel();
    unsubscribe?.();
  };
}
