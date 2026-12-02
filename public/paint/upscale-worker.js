import { upscaleTiles } from './modules/upscale-tiles.js';
import { upscaleAttempts } from './modules/upscale-attempts.js';

async function upscaleWorker({ data }) {
  const report = (message, value) => self.postMessage({ message, value });
  try {
    const model = data.model;
    report('Loading saved neural runtime…');
    const assets = data.runtime;
    const urls = {};
    for (const [name, bytes] of Object.entries(assets)) {
      urls[name] = URL.createObjectURL(
        new Blob([bytes], { type: name.endsWith('.wasm') ? 'application/wasm' : 'text/javascript' }),
      );
    }
    const ort = await import(urls['ort.webgpu.min.mjs']);
    ort.env.wasm.wasmPaths = {
      mjs: urls['ort-wasm-simd-threaded.jsep.mjs'],
      wasm: urls['ort-wasm-simd-threaded.jsep.wasm'],
    };
    ort.env.wasm.numThreads = 1;
    const bytes = data.bytes;
    let lastError;
    for (const { provider, tile } of upscaleAttempts(model, Boolean(navigator.gpu))) {
      let session;
      try {
        report('Preparing ' + (provider === 'webgpu' ? 'GPU' : 'CPU') + ' inference · ' + tile + ' px tiles…', 0);
        session = await ort.InferenceSession.create(bytes, { executionProviders: [provider] });
        const result = await upscaleTiles(
          data.pixels,
          data.w,
          data.h,
          data.scale,
          tile,
          model.pad,
          async (input, w, h) => {
            const tensor = new ort.Tensor('float32', input, [1, 3, h, w]);
            try {
              const output = await session.run({ input: tensor });
              return output.output;
            } finally {
              tensor.dispose();
            }
          },
          (done, total) =>
            report((provider === 'webgpu' ? 'GPU' : 'CPU') + ' · tile ' + done + ' / ' + total, done / total),
        );
        self.postMessage({ result }, [result.pixels.buffer]);
        return;
      } catch (error) {
        lastError = error;
        if (provider === 'webgpu') report('GPU inference failed. Trying a smaller tile or CPU…', 0);
      } finally {
        await session?.release();
      }
    }
    throw lastError || new Error('Neural inference unavailable.');
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'AI upscaling failed.' });
  }
}

self.onmessage = upscaleWorker;
