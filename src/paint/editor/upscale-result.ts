import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { upscale } from './state-upscale.js';
import { $ } from './dom.js';
import { refreshModelManager } from './model-manager.js';
import { withNativeUpscaleView } from './upscale-native-view.js';
import { createUpscaleResultView } from '../engine/upscale-result-state.js';
import { createUpscaleResultExport } from '../engine/upscale-result-export.js';
import { encodeExactPng } from './exact-png.js';
import { downloadBlob } from './download-blob.js';
import { surfaces } from './state-surfaces.js';
import { createUpscaleJobs } from '../engine/upscale-job.js';

export function clearUpscaleImage() {
  upscale.upscaleResultExport.cancel();
  upscale.upscaleResultView.clear();
}

export function discardUpscaleResult() {
  if (shared.sharedUpscale) shared.sharedUpscale.port.cancel(shared.sharedUpscale.checkpoint);
  shared.sharedUpscale = null;
  clearUpscaleImage();
}

export function initializeUpscaleResult() {
  upscale.upscaleResultView = createUpscaleResultView<HTMLCanvasElement>((state) => {
    withNativeUpscaleView(({ renderNativeUpscaleResult }) => {
      if (upscale.upscaleResultView.getSnapshot() === state) renderNativeUpscaleResult($, state);
    });
  });
  upscale.upscaleResultExport = createUpscaleResultExport({
    result: () => upscale.upscaleResultView.getSnapshot().result,
    encode: (canvas) => encodeExactPng(canvas),
    download: (blob, name) => downloadBlob(blob, name, surfaces.image.ownerDocument),
    status: (status) => upscale.upscaleFeedback.update({ status }),
  });
  shared.sharedUpscale = null;
  upscale.upscaleJobs = createUpscaleJobs({
    clear: clearUpscaleImage,
    running(running) {
      upscale.upscaleSettings.update({ busy: running, running });
      upscale.upscaleFeedback.update({ running, progress: null });
    },
    feedback: (patch) => upscale.upscaleFeedback.update(patch),
    complete: (result, original) => upscale.upscaleResultView.complete(result, original, model.maxPixels),
    stopped: () => void refreshModelManager(),
  });
}
