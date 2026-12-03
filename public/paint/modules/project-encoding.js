import { projectHeader } from './project-format.js';
import { createRecoveryEncoder } from './recovery-encoder.js';
import { encodeRecoverySource } from './raster-transform-storage.js';

// Copy-on-write canvases share compressed pixels across history checkpoints.
export function createProjectEncoder(resizeHistory, cache) {
  const encodeRecoveryLayer = createRecoveryEncoder();
  return async function encodeRecoveryState(state, pixels) {
    const encoded = [];
    for (const item of state.layers) {
      if (!pixels.has(item.canvas)) pixels.set(item.canvas, pixels.size);
      const originalRaster = await encodeRecoverySource(item.canvas, cache, pixels, encodeRecoveryLayer);
      encoded.push({
        ...(await encodeRecoveryLayer(item)),
        pixelId: pixels.get(item.canvas),
        ...(originalRaster ? { originalRaster } : {}),
      });
    }
    return {
      ...projectHeader(state.width, state.height, state.layers, state.activeId),
      layers: encoded,
      resized: resizeHistory.has(state),
    };
  };
}
