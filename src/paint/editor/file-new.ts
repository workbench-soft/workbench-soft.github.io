import { input } from './state-input.js';
import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { blockSharedChange } from './shared-access.js';
import { resetCanvas } from './document-reset.js';
import { renderDocument } from './document-raster.js';
import { renderLayers } from './layer-presentation.js';
import { startRecent } from './recovery-lifecycle.js';
import { say } from './tool-settings.js';
import { createBlankImage } from '../engine/new-image.js';
import { requestEditorForm, canvasForm } from '../../../public/paint/modules/editor-forms.js';

export async function newImage() {
  if (blockSharedChange()) return;
  return createBlankImage({
    busy: () => Boolean(input.gesture || model.loadingProject),
    generation: () => model.documentRevisions.generation,
    request: () => requestEditorForm(document, canvasForm(model.maxPixels)),
    maxPixels: model.maxPixels,
    confirmDiscard: recovery.confirmDiscard,
    create(w, h, name) {
      resetCanvas(w, h);
      model.ctx.fillStyle = '#fff';
      model.ctx.fillRect(0, 0, w, h);
      renderDocument();
      renderLayers(true);
      startRecent(name);
    },
    refreshRecent: recovery.refreshRecoveryDrafts,
    say,
  });
}
