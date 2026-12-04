import { drawing } from './state-drawing.js';
import { input } from './state-input.js';
import { recovery } from './state-recovery.js';
import { shared } from './state-shared.js';
import { view } from './state-view.js';
import { cancelNavigation } from './pointer-events.js';
import { setAltHeld } from './temporary-tools.js';
import { refreshModifierHints } from './pointer-modifiers.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { settleOpacity } from './document-raster.js';
import { recoveryError } from './project-save.js';
import { routeKeyDown, routeKeyUp } from '../engine/keyboard-routing.js';

export function initializeKeyboardEvents() {
  document.addEventListener('keydown', (e) => routeKeyDown(e, drawing.keyboardPorts));
  document.addEventListener('keyup', (e) => routeKeyUp(e, drawing.keyboardPorts));
  window.addEventListener('blur', () => {
    cancelNavigation();
    input.space = false;
    input.shiftHeld = false;
    input.hoverLock.axis = null;
    input.commandHeld = false;
    input.clonePointer = null;
    setAltHeld(false);
    refreshModifierHints();
    refreshCloneIndicators();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      shared.sharedPresence?.clear();
      view.viewportMotion.stop();
      if (!input.gesture) settleOpacity();
      void recovery.flushRecovery();
    } else recovery.refreshRecoveryDrafts().catch(recoveryError);
  });
}
