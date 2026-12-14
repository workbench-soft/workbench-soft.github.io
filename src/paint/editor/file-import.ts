import { input } from './state-input.js';
import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { blockSharedChange } from './shared-access.js';
import { makeCanvas } from './surfaces.js';
import { addLayer } from './layer-commands.js';
import { preserveDropRecent, replaceImportedDocument } from './file-replace.js';
import { resetCanvas } from './document-reset.js';
import { renderDocument } from './document-raster.js';
import { renderLayers } from './layer-presentation.js';
import { startRecent } from './recovery-lifecycle.js';
import { say } from './tool-settings.js';
import { countRetainedLayerPixels } from '../engine/document-model.js';
import { pixelBounds } from '../engine/pixel-bounds.js';
import { createBlankImage } from '../engine/new-image.js';
import { retainedPngs } from '../engine/project-retained-png.js';
import type { prepareImportArchive } from '../engine/image-import.js';
import { requestEditorForm, canvasForm } from '../../../public/paint/modules/editor-forms.js';

export async function openFile(file: File | undefined, asLayer = false, fromDrop = false) {
  if (shared.sharedEditor?.active && !asLayer) {
    blockSharedChange();
    return false;
  }
  if (shared.sharedHold || shared.sharedDocumentEdits.pending || !shared.sharedDocumentEdits.access('add').allowed)
    return false;
  if (!file?.type.startsWith('image/')) return false;
  const generation = model.documentRevisions.generation;
  const revision = model.documentRevisions.revision;
  const sharedActive = Boolean(shared.sharedEditor?.active);
  let imported = false;
  const path = '/paint/modules/image-import.js';
  const importer: typeof import('../engine/image-import.js') | null = await import(path).catch(() => null);
  if (generation !== model.documentRevisions.generation) return false;
  if (!importer) {
    say('Could not open that image.');
    return false;
  }
  let retainedPng: Awaited<ReturnType<typeof prepareImportArchive>>;
  await importer.importImageFile(file, asLayer, {
    busy: () =>
      Boolean(
        input.gesture ||
        model.loadingProject ||
        shared.sharedHold ||
        (!asLayer && shared.sharedEditor?.active) ||
        (fromDrop && (shared.sharedDocumentEdits.pending || model.documentRevisions.revision !== revision ||
          Boolean(shared.sharedEditor?.active) !== sharedActive)),
      ),
    generation: () => model.documentRevisions.generation,
    createUrl: (file) => URL.createObjectURL(file),
    revokeUrl: (url) => URL.revokeObjectURL(url),
    async load(url) {
      const image = new Image();
      image.src = url;
      await image.decode();
      if (!shared.sharedEditor?.active) retainedPng = await importer.prepareImportArchive(file, image);
      return image;
    },
    maxPixels: model.maxPixels,
    maxLayerPixels: model.maxLayerPixels,
    documentSize: () => ({ width: surfaces.image.width, height: surfaces.image.height }),
    makeCanvas,
    currentLayerPixels: () => countRetainedLayerPixels(model.layers, surfaces.rasterTransforms.retained),
    keepSource: () => Boolean(retainedPng),
    archive(canvas) {
      if (retainedPng) retainedPngs.set(canvas, retainedPng);
    },
    pixelBounds,
    addLayer(canvas, name, original) {
      const before = model.documentRevisions.revision;
      addLayer(canvas, name, original);
      imported = model.documentRevisions.revision !== before;
    },
    confirmDiscard: fromDrop ? preserveDropRecent : recovery.confirmDiscard,
    replaceDocument(img, w, h, name) {
      replaceImportedDocument(img, w, h, name, retainedPng, fromDrop);
      imported = true;
    },
    say,
  });
  return imported;
}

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
