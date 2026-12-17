import { input } from './state-input.js';
import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { blockSharedChange } from './shared-access.js';
import { resetCanvas } from './document-reset.js';
import { renderDocument } from './document-raster.js';
import { renderLayers } from './layer-presentation.js';
import { startRecent } from './recovery-lifecycle.js';
import { say } from './tool-settings.js';
import { showPhotoDropZone } from './photo-drop-zone.js';

export async function newImage() {
  if (blockSharedChange()) return;
  const generation = model.documentRevisions.generation;
  const path = '/paint/modules/new-image.js';
  const commands: typeof import('../engine/new-image.js') | null = await import(path).catch(() => null);
  if (generation !== model.documentRevisions.generation || blockSharedChange()) return;
  if (!commands) return say('Could not open the new image dialog.');
  return commands.createBlankImage({
    busy: () => Boolean(input.gesture || model.loadingProject),
    generation: () => model.documentRevisions.generation,
    request: () => commands.requestBlankImage(document, model.maxPixels),
    maxPixels: model.maxPixels,
    confirmDiscard: recovery.confirmDiscard,
    create(w, h, name) {
      resetCanvas(w, h);
      model.ctx.fillStyle = '#fff';
      model.ctx.fillRect(0, 0, w, h);
      renderDocument();
      renderLayers(true);
      startRecent(name);
      showPhotoDropZone(true);
    },
    refreshRecent: recovery.refreshRecoveryDrafts,
    say,
  });
}
