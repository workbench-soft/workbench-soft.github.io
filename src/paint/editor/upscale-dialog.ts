import { inpaint } from './state-inpaint.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { models } from './state-models.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { upscale } from './state-upscale.js';
import { discardUpscaleResult } from './upscale-result.js';
import { allowSharedTool } from './shared-access.js';
import { settleOpacity } from './document-raster.js';
import { setAltHeld } from './temporary-tools.js';
import { refreshModelManager } from './model-manager.js';
import { refreshSeedVR2 } from './upscale-seed.js';
import { upscaleOptionsState } from '../engine/upscale-options.js';
import { upscaleModels } from '../../../public/paint/modules/model-config.js';
import { removeRuntimeOnDemand } from './model-removal-action.js';

export function upscaleOptions() {
  if (upscale.upscaleJobs.busy() || models.modelDownload) return;
  discardUpscaleResult();
  const state = upscaleOptionsState(
    surfaces.image.width,
    surfaces.image.height,
    upscale.upscaleSettings.getSnapshot(),
    upscaleModels,
  );
  upscale.upscaleSettings.update({ valid: state.valid, busy: false });
  upscale.upscaleFeedback.update(state.feedback);
}

export function stopUpscale() {
  upscale.upscaleJobs.stop();
}

export function closeUpscale() {
  upscale.seedAvailability.cancel();
  stopUpscale();
  models.modelDownload?.abort();
  discardUpscaleResult();
  upscale.upscaleDialog.close();
}

export function openUpscale() {
  if (shared.sharedDocumentEdits.pending || !allowSharedTool('upscale')) return;
  if (
    input.gesture ||
    input.touches.size ||
    model.loadingProject ||
    ui.exporter.isBusy() ||
    inpaint.aiDialog.open ||
    upscale.upscaleDialog.open
  )
    return;
  settleOpacity();
  input.space = false;
  setAltHeld(false);
  upscaleOptions();
  upscale.upscaleDialog.showModal();
  void refreshModelManager();
  void refreshSeedVR2();
}

export function deleteUpscaleRuntime() {
  return removeRuntimeOnDemand(models.modelCatalogue, models.modelOperations, models.modelStoragePorts, () =>
    import(new URL('./modules/model-removal.js', import.meta.url).href),
  );
}

export function compareUpscale() {
  upscale.upscaleResultView.compare();
}

export function saveUpscale() {
  return upscale.upscaleResultExport.save();
}

export function initializeUpscaleDialog() {
  upscale.nativeUpscaleDialog?.addEventListener(
    'cancel',
    (event) => {
      event.preventDefault();
      closeUpscale();
    },
    { signal: upscale.nativeUpscaleEvents.signal },
  );
}
