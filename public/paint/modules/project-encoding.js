import { projectHeader } from './project-format.js';
import { createRecoveryEncoder } from './recovery-encoder.js';

// Copy-on-write canvases share compressed pixels across history checkpoints.
export function createProjectEncoder(resizeHistory) {
  const encodeRecoveryLayer = createRecoveryEncoder();
  return async function encodeRecoveryState(state, pixels) {
    const encoded = [];
    for (const item of state.layers) {
      if (!pixels.has(item.canvas)) pixels.set(item.canvas, pixels.size);
      encoded.push({ ...(await encodeRecoveryLayer(item)), pixelId: pixels.get(item.canvas) });
    }
    return {
      ...projectHeader(state.width, state.height, state.layers, state.activeId),
      layers: encoded,
      resized: resizeHistory.has(state),
    };
  };
}
