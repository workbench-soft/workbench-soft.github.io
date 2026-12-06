// Generated from src/paint/engine/upscale-runtime.ts. Do not edit directly.
import { readUpscaleRuntimeRequest, upscaleRuntimeFiles } from './upscale-runtime-request.js';
import { runUpscaleAttempts } from './upscale-runtime-attempts.js';
export async function runUpscaleRuntime(data, ports) {
  const request = readUpscaleRuntimeRequest(data);
  const urls = {};
  try {
    ports.report('Loading saved neural runtime…');
    for (const name of upscaleRuntimeFiles) urls[name] = ports.createUrl(name, request.runtime[name]);
    const runtime = await ports.load(urls['ort.webgpu.min.mjs']);
    runtime.env.wasm.wasmPaths = {
      mjs: urls['ort-wasm-simd-threaded.jsep.mjs'],
      wasm: urls['ort-wasm-simd-threaded.jsep.wasm'],
    };
    runtime.env.wasm.numThreads = 1;
    return await runUpscaleAttempts(request, runtime, ports);
  } finally {
    for (const url of Object.values(urls)) {
      try {
        ports.revokeUrl(url);
      } catch {
        continue;
      }
    }
  }
}
