// Generated from src/paint/engine/upscale-runtime-attempts.ts. Do not edit directly.
import { upscaleAttempts } from './upscale-attempts.js';
import { upscaleTiles } from './upscale-tiles.js';
import { inferUpscaleTile } from './upscale-runtime-tensors.js';
export async function runUpscaleAttempts(request, runtime, ports) {
  let lastError;
  for (const { provider, tile } of upscaleAttempts(request.model, ports.gpu)) {
    let session;
    try {
      const label = provider === 'webgpu' ? 'GPU' : 'CPU';
      ports.report('Preparing ' + label + ' inference · ' + tile + ' px tiles…', 0);
      session = await runtime.InferenceSession.create(request.bytes, { executionProviders: [provider] });
      const active = session;
      return await upscaleTiles(
        request.pixels,
        request.w,
        request.h,
        request.scale,
        tile,
        request.model.pad,
        (input, w, h) => inferUpscaleTile(runtime, active, input, w, h),
        (done, total) => ports.report(label + ' · tile ' + done + ' / ' + total, done / total),
      );
    } catch (error) {
      lastError = error;
      if (provider === 'webgpu') ports.report('GPU inference failed. Trying a smaller tile or CPU…', 0);
    } finally {
      try {
        await session?.release();
      } catch {}
    }
  }
  throw lastError ?? new Error('Neural inference unavailable.');
}
