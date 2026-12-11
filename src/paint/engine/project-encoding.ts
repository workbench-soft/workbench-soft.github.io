import { projectHeader } from './project-format.js';
import { createRecoveryEncoder } from './recovery-encoder.js';
import { encodeRecoverySource } from './raster-transform-storage.js';
import { encodeProjectSnapshot } from './project-snapshot.js';
import type { Cache } from './raster-transform-storage-types.js';

type Layer = { id: number; canvas: HTMLCanvasElement };
type State<L extends Layer> = { width: number; height: number; activeId: number; layers: readonly L[] };
type Pixels = Map<HTMLCanvasElement, number>;
type EncodedLayer<L extends Layer> = Omit<L, 'canvas' | 'id'> & { png: Blob };
type Header = ReturnType<typeof projectHeader>;
type EncodedSource = Awaited<ReturnType<typeof encodeRecoverySource<HTMLCanvasElement>>>;

// Copy-on-write canvases share compressed pixels across history checkpoints.
export function createProjectEncoder(
  resizeHistory: WeakSet<object>,
  cache?: Cache<HTMLCanvasElement> | null,
  encodeRaster?: Parameters<typeof createRecoveryEncoder>[0],
) {
  const encodeRecoveryLayer = createRecoveryEncoder(encodeRaster);
  const ports = {
    encodeLayer: encodeRecoveryLayer,
    encodeSource: (canvas: HTMLCanvasElement, pixels: Pixels) =>
      encodeRecoverySource(canvas, cache, pixels, encodeRecoveryLayer),
    header: projectHeader,
    resized: (state: object) => resizeHistory.has(state),
  };
  return <L extends Layer>(state: State<L>, pixels: Pixels) =>
    encodeProjectSnapshot<L, EncodedLayer<L>, EncodedSource, Header>(state, pixels, ports);
}
