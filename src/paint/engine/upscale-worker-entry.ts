import { runUpscaleRuntime } from './upscale-runtime.js';

self.onmessage = async ({ data }: MessageEvent<unknown>) => {
  try {
    const result = await runUpscaleRuntime(data, {
      gpu: 'gpu' in navigator && Boolean(navigator.gpu),
      createUrl: (name, bytes) =>
        URL.createObjectURL(
          new Blob([bytes], { type: name.endsWith('.wasm') ? 'application/wasm' : 'text/javascript' }),
        ),
      revokeUrl: (url) => URL.revokeObjectURL(url),
      load: (url) => import(url),
      report: (message, value) => self.postMessage({ message, value }),
    });
    // The owner terminates this worker on receipt; finish cleanup before transferring success.
    self.postMessage({ result }, { transfer: [result.pixels.buffer] });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'AI upscaling failed.' });
  }
};
