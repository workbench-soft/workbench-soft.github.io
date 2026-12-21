import { input } from './state-input.js';
import { shared } from './state-shared.js';
import { choose, sampleSharedPresence } from './tool-palette.js';
import { refreshModifierHints, syncModifiers } from './pointer-modifiers.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { point } from './viewport-navigation.js';
import { syncTemporaryToolTransition } from '../engine/temporary-tool.js';
import { sourceTool } from '../engine/gesture-start-routing.js';

export function syncTemporaryTool(announce = true) {
  if (shared.sharedHold || shared.sharedDocumentEdits?.starting || shared.sharedDocumentEdits?.pending) return false;
  return syncTemporaryToolTransition({
    read: () => ({
      tool: input.tool,
      lastNonMoveTool: input.lastNonMoveTool,
      returnTool: input.altReturnTool,
      altHeld: input.altHeld,
      gesture: Boolean(input.gesture),
      touches: input.touches.size > 0,
    }),
    choose: (tool) => choose(tool, true, announce),
    setReturnTool: (tool) => (input.altReturnTool = tool),
  });
}

export function setAltHeld(held: boolean) {
  if (input.altHeld === held) {
    if (!held && input.altReturnTool !== null) syncTemporaryTool();
    return;
  }
  input.altHeld = held;
  syncTemporaryTool();
  refreshModifierHints();
  if (sourceTool(input.tool) && !input.gesture) refreshCloneIndicators(false);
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
  if (!input.gesture && (sourceTool(input.tool) || input.tool === 'inpaint' || input.shiftHeld || input.hoverLock.axis))
    scheduleHoverRefresh();
}

export function initializeTemporaryTools() {
  input.hoverFrame = null;
}
