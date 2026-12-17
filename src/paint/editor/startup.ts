import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { surfaces } from './state-surfaces.js';
import { resetCanvas } from './document-reset.js';
import { renderDocument } from './document-raster.js';
import { renderLayers } from './layer-presentation.js';
import { choose } from './tool-palette.js';
import { initRecovery } from './recovery-lifecycle.js';
import { showPhotoDropZone } from './photo-drop-zone.js';

export function initializeStartup() {
  resetCanvas(960, 600);
  model.ctx.fillStyle = '#fff';
  model.ctx.fillRect(0, 0, surfaces.image.width, surfaces.image.height);
  renderDocument();
  renderLayers(true);
  choose('brush');
  showPhotoDropZone(true);
  recovery.recoveryStartup = initRecovery();
}
