import type { ShareSource } from '../collaboration/share-source-types';
import type { DocumentSnapshot, Layer } from './types';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { upscale } from './state-upscale.js';
import { documentState, newLayer } from './document-capture.js';
import { discardUpscaleResult } from './upscale-result.js';
import { say } from './tool-settings.js';
import { blockSharedChange } from './shared-access.js';
import { restore } from './document-restore.js';
import { remember } from './document-reset.js';
import { closeUpscale } from './upscale-dialog.js';
import { validExportSize } from '../engine/export-image.js';
import { captureSharedSource } from '../engine/shared-source-capture.js';
import { applyUpscaleResult } from '../engine/upscale-result-apply.js';

export async function useUpscale(): Promise<void> {
  if (shared.sharedEditor?.active) {
    const canvas = upscale.upscaleResultView.getSnapshot().result;
    if (!canvas || !validExportSize(canvas.width, canvas.height, model.maxPixels)) return;
    if (!shared.sharedUpscale || shared.sharedHold) {
      upscale.upscaleFeedback.update({
        status: 'Start a new result from the current shared project, or save this PNG.',
      });
      return;
    }
    if (
      !confirm(
        'Replace the shared canvas with this upscaled image? This starts a new shared version and clears shared undo history. Other participants must reopen the project. The previous version is retained for recovery.',
      )
    )
      return;
    if (upscale.upscaleResultView.getSnapshot().result !== canvas) return;
    const pending = shared.sharedUpscale;
    let result: ShareSource;
    try {
      const item = newLayer('Upscaled image', canvas.width, canvas.height);
      const context = item.canvas.getContext('2d');
      if (!context) throw new Error('Could not prepare the shared upscaled image.');
      context.drawImage(canvas, 0, 0);
      result = captureSharedSource(
        { width: canvas.width, height: canvas.height, layers: [item] },
        surfaces.rasterTransforms,
      );
    } catch (error) {
      upscale.upscaleFeedback.update({
        status:
          error instanceof Error && error.message ? error.message : 'Could not prepare the shared upscaled image.',
      });
      return;
    }
    shared.sharedUpscale = null;
    upscale.upscaleResultExport.cancel();
    upscale.upscaleDialog.close();
    try {
      await pending.port.replace(result, pending.checkpoint);
      discardUpscaleResult();
      say('Shared canvas replaced. The previous version is available in shared project versions.');
    } catch {
      upscale.upscaleFeedback.update({
        status: 'Shared replacement was not confirmed. Save this PNG or open saved shared copies for recovery.',
      });
      upscale.upscaleDialog.showModal();
    }
    return;
  }
  return applyUpscaleResult<DocumentSnapshot, Layer>({
    blocked: () => shared.sharedHold || model.loadingProject || blockSharedChange(),
    result: () => upscale.upscaleResultView.getSnapshot().result,
    maxPixels: model.maxPixels,
    confirm: (message) => confirm(message),
    snapshot: documentState,
    newLayer,
    restore,
    remember,
    close: closeUpscale,
    say,
    status: (status) => upscale.upscaleFeedback.update({ status }),
  });
}
