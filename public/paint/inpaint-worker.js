import { localInpaint } from './modules/inpaint.js';

self.onmessage = ({ data }) => {
  try {
    const result = localInpaint(data.w, data.h, data.pixels, data.coverage, data.texture, data.blend);
    self.postMessage({ result }, [result.buffer]);
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'Local repair failed.' });
  }
};
