import type { UpscaleJobs } from './upscale-job.js';
import { prepareSeedInput, renderSeedResult } from './upscale-raster.js';

type Request = {
  image: HTMLCanvasElement;
  hostname: string;
  available: boolean;
  resolution: string;
  maximum: string;
  half: boolean;
};
type Ports = {
  makeCanvas(): HTMLCanvasElement;
  encode(canvas: HTMLCanvasElement): Promise<Blob | null>;
  fetch: typeof fetch;
  headers: Record<string, string>;
  decode(blob: Blob): Promise<ImageBitmap>;
};

export async function runSeedVR2Upscale(request: Request, jobs: UpscaleJobs, ports: Ports) {
  if (!request.available || request.hostname !== '127.0.0.1') return;
  const task = jobs.begin('Sending image to your ComfyUI SeedVR2 workflow…');
  if (!task) return;
  try {
    const { original, input, hasTransparency } = prepareSeedInput(ports.makeCanvas, request.image);
    const png = await ports.encode(input);
    if (!task.current()) return;
    if (!png) throw new Error('Could not prepare the SeedVR2 input.');
    const query = new URLSearchParams({
      resolution: request.resolution,
      max: request.maximum,
      half: request.half ? '1' : '0',
    });
    task.feedback({ status: 'SeedVR2 is processing in ComfyUI…' });
    const response = await ports.fetch('/paint/seedvr2/upscale?' + query, {
      method: 'POST',
      headers: { ...ports.headers, 'Content-Type': 'image/png' },
      body: png,
      signal: task.signal,
    });
    if (!task.current()) return;
    if (!response.ok) throw new Error((await response.json()).error || 'SeedVR2 failed.');
    const blob = await response.blob();
    if (!task.current()) return;
    const bitmap = await ports.decode(blob);
    try {
      if (!task.current()) return;
      if (!bitmap.width || !bitmap.height || bitmap.width > 4096 || bitmap.height > 4096)
        throw new Error('SeedVR2 returned an image outside the supported dimensions.');
      const result = renderSeedResult(ports.makeCanvas, bitmap, original, hasTransparency);
      task.complete(result, original, 'SeedVR2 ready: ' + result.width + ' × ' + result.height + ' px.');
    } finally {
      bitmap.close();
    }
  } catch (error) {
    task.fail(error);
  }
}
