import { drawing } from './state-drawing.js';
import { input } from './state-input.js';
import { recovery } from './state-recovery.js';
import { shared } from './state-shared.js';
import { cancelNavigation } from './pointer-events.js';
import { setAltHeld } from './temporary-tools.js';
import { refreshModifierHints } from './pointer-modifiers.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { settleOpacity } from './document-raster.js';
import { recoveryError } from './project-save.js';
import { routeKeyDown, routeKeyUp } from '../engine/keyboard-routing.js';
import { initializeShortcutHelp } from './shortcut-help.js';

export function resetKeyboardInput() {
  input.space = false;
  input.shiftHeld = false;
  input.hoverLock.axis = null;
  input.commandHeld = false;
  input.clonePointer = null;
  setAltHeld(false);
  cancelNavigation();
  refreshModifierHints();
  refreshCloneIndicators();
}

export function initializeKeyboardEvents() {
  const shortcutHelp = initializeShortcutHelp();
  document.addEventListener('keydown', (e) => {
    if (!shortcutHelp(e)) routeKeyDown(e, drawing.keyboardPorts);
  });
  document.addEventListener('keyup', (e) => routeKeyUp(e, drawing.keyboardPorts));
  window.addEventListener('blur', resetKeyboardInput);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      resetKeyboardInput();
      shared.sharedPresence?.clear();
      settleOpacity();
      void recovery.flushRecovery();
    } else recovery.refreshRecoveryDrafts().catch(recoveryError);
  });
}
