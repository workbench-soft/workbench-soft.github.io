import { surfaces } from './state-surfaces.js';
import { upscale } from './state-upscale.js';
import { makeCanvas } from './surfaces.js';
import { runSeedVR2Upscale } from '../engine/seedvr2-upscale.js';
import { modelHeaders } from '../../../public/paint/modules/model-config.js';

export async function upscaleWithSeedVR2(input: HTMLCanvasElement = surfaces.image) {
  const settings = upscale.upscaleSettings.getSnapshot();
  await runSeedVR2Upscale(
    {
      image: input,
      hostname: location.hostname,
      available: settings.seedAvailable,
      resolution: settings.resolution,
      maximum: settings.maximum,
      half: settings.half,
    },
    upscale.upscaleJobs,
    {
      makeCanvas,
      fetch: (url, init) => fetch(url, init),
      headers: modelHeaders,
      encode: (canvas) => new Promise((resolve) => canvas.toBlob(resolve, 'image/png')),
      decode: (blob) => createImageBitmap(blob),
    },
  );
}
