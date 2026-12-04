import { input } from './state-input.js';
import { choose, sampleSharedPresence } from './tool-palette.js';
import { refreshModifierHints, syncModifiers } from './pointer-modifiers.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { point } from './viewport-navigation.js';

export function syncTemporaryTool() {
  if (input.gesture || input.touches.size || (input.tool === 'inpaint' && input.altReturnTool === null)) return;
  if (input.altHeld && input.altReturnTool === null) {
    input.altReturnTool = input.tool;
    choose(input.tool === 'transform' ? input.lastNonMoveTool : 'transform', true);
  } else if (!input.altHeld && input.altReturnTool !== null) {
    const previous = input.altReturnTool;
    input.altReturnTool = null;
    choose(previous, true);
  }
}

export function setAltHeld(held: boolean) {
  if (input.altHeld === held) return;
  input.altHeld = held;
  syncTemporaryTool();
  refreshModifierHints();
}

export function scheduleHoverRefresh() {
  if (input.hoverFrame !== null) return;
  input.hoverFrame = requestAnimationFrame(() => {
    input.hoverFrame = null;
    if (!input.gesture) refreshCloneIndicators(false);
  });
}

export function trackClonePointer(e: PointerEvent) {
  input.clonePointer = e.pointerType === 'touch' ? null : { clientX: e.clientX, clientY: e.clientY };
  syncModifiers(e);
  if (!input.gesture && e.pointerType !== 'touch') sampleSharedPresence(point(e));
  if (!input.gesture && (['clone', 'inpaint'].includes(input.tool) || input.shiftHeld || input.hoverLock.axis))
    scheduleHoverRefresh();
}

export function initializeTemporaryTools() {
  input.hoverFrame = null;
}
