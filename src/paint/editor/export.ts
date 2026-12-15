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
import { downloadBlob } from '../../../public/paint/modules/download-blob.js';

function saveBlob(blob: Blob, name: string) {
  const ownerDocument = surfaces.image.ownerDocument;
  const view = ownerDocument.defaultView;
  if (!view) throw new Error('The export document is not attached to a browser window.');
  downloadBlob(blob, name, {
    createObjectUrl: (value) => view.URL.createObjectURL(value),
    createAnchor: () => ownerDocument.createElement('a'),
    schedule: (callback, delay) => view.setTimeout(callback, delay),
    revokeObjectUrl: (url) => view.URL.revokeObjectURL(url),
  });
}

export function initializeExport() {
  ui.exporter = createExportController({
    $,
    eventTarget: document,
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
    saveBlob,
    loadRgbaPng: (): Promise<typeof import('../engine/export-rgba-png.js')> =>
      import(new URL('./modules/export-rgba-png.js', surfaces.image.ownerDocument.baseURI).href),
  });
  ui.download = ui.exporter.open;
}
