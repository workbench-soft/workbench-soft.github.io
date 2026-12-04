import { models } from './state-models.js';
import { upscale } from './state-upscale.js';
import { upscaleOptions } from './upscale-dialog.js';
import { createSeedAvailability } from '../engine/seedvr2-availability.js';
import { modelHeaders } from '../../../public/paint/modules/model-config.js';

export function refreshSeedVR2() {
  return upscale.seedAvailability.refresh();
}

export function initializeUpscaleSeed() {
  upscale.seedAvailability = createSeedAvailability({
    hostname: location.hostname,
    fetch: (url, init) => fetch(url, init),
    headers: modelHeaders,
    open: () => upscale.upscaleDialog.open,
    busy: () => Boolean(upscale.upscaleJobs.busy() || models.modelDownload),
    model: () => upscale.upscaleSettings.getSnapshot().model,
    update: (patch) => upscale.upscaleSettings.update(patch),
    fallback() {
      upscale.upscaleSettings.update({ model: 'photo' });
      upscaleOptions();
    },
  });
  models.modelDownload = null;
}
