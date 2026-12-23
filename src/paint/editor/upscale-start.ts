import { models } from './state-models.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { upscale } from './state-upscale.js';
import { createModuleWorker } from './module-worker.js';
import { makeCanvas } from './surfaces.js';
import { allowSharedTool } from './shared-access.js';
import { discardUpscaleResult } from './upscale-result.js';
import { refreshModelManager } from './model-manager.js';
import { upscaleWithSeedVR2 } from './upscale-seed-run.js';
export { upscaleWithSeedVR2 } from './upscale-seed-run.js';
import type { SharedRoomReplacementPort } from '../collaboration/shared-room-replacement';
import { getPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { copyRasterSurface } from '../engine/raster-surface.js';
import { runNeuralUpscale } from '../engine/neural-upscale.js';
import { modelDownloadFeedback } from '../../../public/paint/modules/upscale-model-view.js';

export async function startUpscale() {
  if (shared.sharedDocumentEdits.pending || !allowSharedTool('upscale')) return;
  const settings = upscale.upscaleSettings.getSnapshot();
  if (upscale.upscaleJobs.busy() || models.modelDownload || settings.startDisabled) return;
  discardUpscaleResult();
  let input = surfaces.image;
  if (shared.sharedEditor?.active) {
    const port = getPaintPort(document, 'shared-room-replacement') as SharedRoomReplacementPort | undefined;
    const checkpoint = port?.checkpoint();
    if (!port || !checkpoint) {
      upscale.upscaleFeedback.update({
        status: 'Wait for all shared changes to be confirmed before starting an upscale.',
      });
      return;
    }
    shared.sharedUpscale = { port, checkpoint };
    input = copyRasterSurface(makeCanvas, surfaces.image, surfaces.image.width, surfaces.image.height, true).canvas;
  }
  if (settings.model === 'seedvr2') {
    await upscaleWithSeedVR2(input);
    return;
  }
  const id = settings.model;
  const model = models.modelCatalogue.models[id];
  void navigator.storage?.persist?.().catch(() => false);
  await runNeuralUpscale(
    { image: input, model, scale: Number(settings.factor), label: models.modelCatalogue.labels[id] },
    upscale.upscaleJobs,
    {
      refresh: refreshModelManager,
      model: (signal, progress) => models.getModelBytes(id, model, models.localModelStorage, signal, progress),
      runtime: models.getRuntimeFiles,
      downloadFeedback: modelDownloadFeedback,
      makeCanvas,
      imageData: (pixels, width, height) => new ImageData(pixels, width, height),
      worker: () => createModuleWorker('upscale-worker'),
    },
  );
}
