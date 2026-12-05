import { input } from './state-input.js';
import { view } from './state-view.js';

export function initializeInputState() {
  input.smartRequest = 0;
  input.smartImageVersion = 0;
  input.smartPending = false;
  input.smartKeyboardPoint = null;
  input.tool = 'brush';
  view.zoom = 1;
  view.viewX = 0;
  view.viewY = 0;
  view.fitMode = true;
  input.selected = false;
  input.selectionBounds = null;
  input.source = null;
  input.sampling = false;
  input.altHeld = false;
  input.shiftHeld = false;
  input.commandHeld = false;
  input.clonePointer = null;
  input.gesture = null;
  input.space = false;
}
