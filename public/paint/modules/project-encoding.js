// Generated from src/paint/engine/project-encoding.ts. Do not edit directly.
import { projectHeader } from './project-format.js';
import { createRecoveryEncoder } from './recovery-encoder.js';
import { encodeRecoverySource } from './raster-transform-storage.js';
import { encodeProjectSnapshot } from './project-snapshot.js';
export function createProjectEncoder(resizeHistory, cache, encodeRaster) {
  const encodeRecoveryLayer = createRecoveryEncoder(encodeRaster);
  const ports = {
    encodeLayer: encodeRecoveryLayer,
    encodeSource: (canvas, pixels) => encodeRecoverySource(canvas, cache, pixels, encodeRecoveryLayer),
    header: projectHeader,
    resized: (state) => resizeHistory.has(state),
  };
  return (state, pixels) => encodeProjectSnapshot(state, pixels, ports);
}
