import { refreshInpaintAvailability } from './inpaint-availability.js';
export { cancelAi, initializeInpaintDialog } from './inpaint-dialog-lifecycle.js';
import { inpaint } from './state-inpaint.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { allowSharedTool } from './shared-access.js';
import { canEdit } from './document-state.js';
import { say } from './tool-settings.js';
import { choose } from './tool-palette.js';
import { setAltHeld } from './temporary-tools.js';

export function openAi(floating = false) {
  if (shared.sharedDocumentEdits.pending || !allowSharedTool('inpaint')) return;
  if (input.gesture || input.touches.size || model.loadingProject || inpaint.aiDialog.open) return;
  if (!canEdit()) {
    say('Select a visible, unlocked layer to edit.');
    return;
  }
  if (!input.selected || !input.selectionBounds) {
    say('Select the area to edit first using Rectangle, Ellipse, Lasso or Magic wand.');
    if (!input.selections.has(input.tool) && input.tool !== 'wand') choose('rectSelect');
    say('Select an area, then choose AI fill.');
    return;
  }
  inpaint.aiFormState.update({
    mode: 'local',
    busy: false,
    status: '',
    geminiAvailable: false,
    geminiVisible: location.hostname === '127.0.0.1',
    geminiReason: '',
  });
  input.space = false;
  setAltHeld(false);
  inpaint.aiFloating = floating === true;
  if (inpaint.aiFloating) {
    const box = surfaces.stage.getBoundingClientRect();
    inpaint.aiDialog.showFloating({
      x: box.left + (input.selectionBounds.x + input.selectionBounds.w) * view.zoom + 12,
      y: box.top + input.selectionBounds.y * view.zoom,
    });
  } else inpaint.aiDialog.showModal();
  refreshInpaintAvailability();
}
