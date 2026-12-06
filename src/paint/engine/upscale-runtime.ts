import { readUpscaleRuntimeRequest, upscaleRuntimeFiles } from './upscale-runtime-request.js';
import { runUpscaleAttempts } from './upscale-runtime-attempts.js';
import type { UpscaleRuntimePorts } from './upscale-runtime-types.js';

export async function runUpscaleRuntime(data: unknown, ports: UpscaleRuntimePorts) {
  const request = readUpscaleRuntimeRequest(data);
  const urls: Record<string, string> = {};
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
