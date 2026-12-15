import { input } from './state-input.js';
import { model } from './state-model.js';
import { localPhotoPixels } from '../engine/raster-limits.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { $ } from './dom.js';
import { makeCanvas } from './surfaces.js';
import { setAltHeld } from './temporary-tools.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { say } from './tool-settings.js';
import { createExportController } from '../../../public/paint/modules/export-controller.js';
import { saveBlobForDocument } from './download-blob.js';

export function initializeExport() {
  ui.exporter = createExportController({
    $,
    eventTarget: surfaces.stage.ownerDocument,
    image: surfaces.image,
    makeCanvas,
    maxPixels: localPhotoPixels,
    busy: () => Boolean(input.gesture || model.loadingProject),
    beforeOpen() {
      input.clonePointer = null;
      setAltHeld(false);
      refreshCloneIndicators();
    },
    say,
    saveBlob: (blob, name) => saveBlobForDocument(surfaces.image.ownerDocument, blob, name),
  });
  ui.download = ui.exporter.open;
}
