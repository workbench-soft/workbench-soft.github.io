import { input } from './state-input.js';
import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { blockSharedChange } from './shared-access.js';
import { makeCanvas } from './surfaces.js';
import { addLayer } from './layer-commands.js';
import { resetCanvas } from './document-reset.js';
import { renderDocument } from './document-raster.js';
import { renderLayers } from './layer-presentation.js';
import { startRecent } from './recovery-lifecycle.js';
import { recoveryError } from './project-save.js';
import { say } from './tool-settings.js';
import { countRetainedLayerPixels } from '../engine/document-model.js';
import { pixelBounds } from '../engine/pixel-bounds.js';
import { createBlankImage } from '../engine/new-image.js';
import { retainedPngs } from '../../../public/paint/modules/project-retained-png.js';
import type { prepareImportedProjectPng } from '../engine/project-icc-png.js';
import { requestEditorForm, canvasForm } from '../../../public/paint/modules/editor-forms.js';

export async function openFile(file: File | undefined, asLayer = false) {
  if (shared.sharedEditor?.active && !asLayer) return blockSharedChange();
  if (shared.sharedHold || shared.sharedDocumentEdits.pending || !shared.sharedDocumentEdits.access('add').allowed)
    return;
  if (!file?.type.startsWith('image/')) return;
  const generation = model.documentRevisions.generation;
  const path = '/paint/modules/image-import.js';
  const importer: typeof import('../engine/image-import.js') | null = await import(path).catch(() => null);
  if (generation !== model.documentRevisions.generation) return;
  if (!importer) return say('Could not open that image.');
  let retainedPng: Awaited<ReturnType<typeof prepareImportedProjectPng>>;
  await importer.importImageFile(file, asLayer, {
    busy: () =>
      Boolean(input.gesture || model.loadingProject || shared.sharedHold || (!asLayer && shared.sharedEditor?.active)),
    generation: () => model.documentRevisions.generation,
    createUrl: (file) => URL.createObjectURL(file),
    revokeUrl: (url) => URL.revokeObjectURL(url),
    async load(url) {
      const image = new Image();
      image.src = url;
      await image.decode();
      if (file.type === 'image/png' && !shared.sharedEditor?.active)
        retainedPng = await readImportPng(file, image).catch(() => undefined);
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
    addLayer,
    confirmDiscard: recovery.confirmDiscard,
    replaceDocument(img, w, h, name) {
      resetCanvas(w, h);
      model.ctx.drawImage(img, 0, 0);
      if (retainedPng) retainedPngs.set(model.ctx.canvas, retainedPng);
      renderDocument();
      renderLayers(true);
      startRecent(name);
      void recovery.refreshRecoveryDrafts().catch(recoveryError);
    },
    say,
  });
}

async function readImportPng(file: Blob, image: HTMLImageElement) {
  const path = '/paint/modules/project-icc-png.js';
  const module: typeof import('../engine/project-icc-png.js') = await import(path);
  return module.prepareImportedProjectPng(file, image.naturalWidth, image.naturalHeight);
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
    recoveryError,
    say,
  });
}
