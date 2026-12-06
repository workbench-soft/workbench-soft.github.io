import { projectHeader } from './project-format.js';
import { createRecoveryEncoder } from './recovery-encoder.js';
import { encodeRecoverySource } from './raster-transform-storage.js';
import { encodeProjectSnapshot } from './project-snapshot.js';

// Copy-on-write canvases share compressed pixels across history checkpoints.
export function createProjectEncoder(resizeHistory, cache) {
  const encodeRecoveryLayer = createRecoveryEncoder();
  const ports = {
    encodeLayer: encodeRecoveryLayer,
    encodeSource: (canvas, pixels) => encodeRecoverySource(canvas, cache, pixels, encodeRecoveryLayer),
    header: projectHeader,
    resized: (state) => resizeHistory.has(state),
  };
  return (state, pixels) => encodeProjectSnapshot(state, pixels, ports);
}
