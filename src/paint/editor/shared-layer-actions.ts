import type { SharedLayerCommands } from '../collaboration/editor-port';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { renderDocument, replaceActive, settleOpacity } from './document-raster.js';
import { say } from './tool-settings.js';

export function sharedLayerAccess(preview = false) {
  if (!shared.sharedEditor?.active) return { allowed: true, reason: null };
  const commands = shared.sharedEditor.commands?.layers;
  if (preview && commands && model.opacityTransaction.pending && shared.sharedEditor.access('brush').allowed)
    return { allowed: true, reason: null };
  return commands?.access() ?? { allowed: false, reason: 'Shared layer controls are unavailable.' };
}

export function changeSharedLayer(action: (commands: SharedLayerCommands) => void) {
  if (!shared.sharedEditor?.active) return false;
  if (input.gesture || model.loadingProject || shared.sharedHold) return true;
  settleOpacity();
  const access = sharedLayerAccess();
  if (!access.allowed) say(access.reason ?? 'Shared layer controls are unavailable.');
  else {
    try {
      const commands = shared.sharedEditor.commands?.layers;
      if (!commands) throw new Error('Shared layer controls are unavailable.');
      action(commands);
    } catch (error) {
      say(error instanceof Error && error.message ? error.message : 'The shared layer could not be changed.');
    }
  }
  return true;
}

export function discardSharedOpacity() {
  const previous = model.opacityTransaction.pending?.layers.find((item) => item.id === model.activeId);
  model.opacityTransaction.reset();
  if (previous) {
    replaceActive({ opacity: previous.opacity });
    renderDocument();
  }
}
