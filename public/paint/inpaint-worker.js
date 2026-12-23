// Generated from src/paint/engine/inpaint-worker-entry.ts. Do not edit directly.
import { localInpaint } from './modules/inpaint.js';
import { isInpaintRequest } from './modules/worker-requests.js';
self.onmessage = ({ data }) => {
  try {
    if (!isInpaintRequest(data)) throw new Error('Local repair request is invalid.');
    const result = localInpaint(data.w, data.h, data.pixels, data.coverage, data.texture, data.blend);
    self.postMessage({ result }, { transfer: [result.buffer] });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'Local repair failed.' });
  }
};
