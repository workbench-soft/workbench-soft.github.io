import { keyboardBlocked, keyboardTarget } from './keyboard-target.js';
import { drawing } from './state-drawing.js';
import { inpaint } from './state-inpaint.js';
import { input } from './state-input.js';
import { ui } from './state-ui.js';
import { view } from './state-view.js';
import { actualSize, fit, point, setZoom } from './viewport-navigation.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { move } from './pointer-move.js';
import { refreshModifierHints, syncModifiers } from './pointer-modifiers.js';
import { cancelSmart, smartKeyboard } from './smart-selection.js';
import { moveKeyboard } from './transform-keyboard.js';
import { redo, undo } from './document-restore.js';
import { deleteSelection, selectAll } from './selection-commands.js';
import { clearMask } from './selection-state.js';
import { cancelNavigation } from './pointer-events.js';
import { cancelAi } from './inpaint-dialog.js';
import { choose, updateGuide } from './tool-palette.js';
import { refreshDragModifiers as refreshGestureModifiers } from '../engine/gesture-modifiers.js';
import { toolShortcuts } from '../../../public/paint/modules/tool-presentation.js';

export function refreshDragModifiers(e: KeyboardEvent) {
  refreshGestureModifiers(input.gesture, e, point, refreshCloneIndicators, move);
}

export function initializeKeyboardCommands() {
  drawing.keyboardPorts = {
    blocked: keyboardBlocked,
    target: keyboardTarget,
    state: () => ({
      exporting: ui.exporter.isOpen(),
      gesture: Boolean(input.gesture),
      touches: input.touches.size > 0,
      smartPending: input.smartPending,
      space: input.space,
      modifiersHeld: input.altHeld || input.shiftHeld || input.commandHeld,
      floatingInpaint: input.tool === 'inpaint' && inpaint.aiDialog.open && inpaint.aiFloating,
    }),
    flushGesture: () => drawing.gestureQueue.flush(),
    syncModifiers,
    refreshDragModifiers,
    smart: smartKeyboard,
    transform: moveKeyboard,
    commands: {
      undo,
      redo,
      export: ui.download,
      selectAll,
      clearMask,
      fit,
      actual: actualSize,
      zoomOut: () => setZoom(view.zoom * 0.8),
      zoomIn: () => setZoom(view.zoom * 1.25),
      cancelSmart,
      cancelNavigation,
      cancelInpaint: cancelAi,
      clearSampling() {
        input.sampling = false;
        updateGuide();
      },
      deleteSelection,
    },
    setSpace(held) {
      input.space = held;
      refreshModifierHints();
      refreshCloneIndicators();
    },
    scroll: (x, y) => view.viewportMotion.scroll(x, y),
    stopMotion: () => view.viewportMotion.stop(),
    shortcuts: toolShortcuts,
    choose,
  };
}
