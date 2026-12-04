import { input } from './state-input.js';
import { model } from './state-model.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { $, requiredElement } from './dom.js';
import { setPropertyButton } from './properties.js';
import { say } from './tool-settings.js';
import { activeLayer } from './document-state.js';
import { makeCanvas } from './surfaces.js';
import { createSmartSelectionSession } from '../engine/smart-selection-session.js';
import { sampleSmartSource } from '../engine/smart-selection-raster.js';
import { createSmartWorker } from './smart-worker.js';

export function finishSmart(message: string) {
  input.smartRecognition.finish(message);
}
export function cancelSmart() {
  input.smartRecognition.cancel();
}

export function initializeSmartSelection() {
  input.transformBounds = null;
  input.smartRecognition = createSmartSelectionSession<number>({
    read: () => ({
      request: input.smartRequest,
      version: input.smartImageVersion,
      layerId: model.activeId,
      tool: input.tool,
      gesture: Boolean(input.gesture),
    }),
    nextRequest: () => ++input.smartRequest,
    worker: createSmartWorker,
    pixels: (width, height) => sampleSmartSource(activeLayer().canvas, width, height, makeCanvas),
    schedule: (callback, delay) => window.setTimeout(callback, delay),
    clearTimer: (timer) => window.clearTimeout(timer),
    pending(value) {
      input.smartPending = value;
      if (value) setPropertyButton('smartCancel', { disabled: false });
    },
    finish(message) {
      if (document.activeElement === $('smartCancel')) {
        const target = input.tool === 'smart' ? requiredElement('smartSelectPoint', HTMLButtonElement) : surfaces.stage;
        target.focus();
      }
      setPropertyButton('smartCancel', { disabled: true });
      ui.propertyPresentation.setSmartProgress(message);
    },
    progress: (message) => ui.propertyPresentation.setSmartProgress(message),
    say,
  });
}
