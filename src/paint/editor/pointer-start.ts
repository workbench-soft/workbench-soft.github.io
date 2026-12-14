import { refineFloatingReview, startMaskInput } from './mask-input.js';
import type { Axis } from './types.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { allowSharedTool } from './shared-access.js';
import { canEdit } from './document-state.js';
import { say } from './tool-settings.js';
import { settleOpacity } from './document-raster.js';
import { flushView } from './viewport-render.js';
import { trackClonePointer } from './temporary-tools.js';
import { point } from './viewport-navigation.js';
import { hoverPoint } from './pointer-modifiers.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { finishSmart, smartSelect } from './smart-selection.js';
import { startResize } from './selection-resize.js';
import { applyPointTool } from './point-tools.js';
import { placeText } from './text-place.js';
import { updateGuide } from './tool-palette.js';
import { renderOverlay, wand } from './selection-preview.js';
import { startTransform } from './transform-start.js';
import { maskMode } from './selection-state.js';
import { startDrawing } from './drawing-start.js';
import { beginEditorGesture } from '../engine/gesture-input-start.js';

export function start(e: PointerEvent) {
  const originalTarget = e.target instanceof Element ? e.target : surfaces.viewport;
  refineFloatingReview(e, originalTarget);
  if (shared.sharedHold || shared.sharedDocumentEdits.pending) return;
  if (!input.space && e.button !== 1 && surfaces.stage.contains(originalTarget) && !allowSharedTool(input.tool)) return;
  beginEditorGesture<PointerEvent, Element, Axis>(e, {
    read: () => ({
      busy: Boolean(input.gesture),
      loading: model.loadingProject,
      tool: input.tool,
      space: input.space,
      sampling:
        input.sampling || (['clone', 'healing'].includes(input.tool) && input.altHeld && input.altReturnTool === null),
      hasSource: Boolean(input.tool === 'healing' ? input.healingSource : input.source),
      isSelection: input.selections.has(input.tool),
    }),
    settle: settleOpacity,
    flushView,
    track: trackClonePointer,
    focus: () => surfaces.stage.focus({ preventScroll: true }),
    point,
    target: () => originalTarget,
    inside: (target) => surfaces.stage.contains(target),
    hover: hoverPoint,
    hitTarget: (event, point, raw) =>
      document.elementFromPoint(
        event.clientX + (point.x - raw.x) * view.zoom,
        event.clientY + (point.y - raw.y) * view.zoom,
      ),
    stage: () => surfaces.stage,
    corner(target) {
      const handle = target.closest('[data-corner]');
      return { handle: Boolean(handle), corner: handle?.getAttribute('data-corner') ?? undefined };
    },
    canEdit,
    beginPan: () => view.viewportMotion.begin(),
    setPan(next) {
      input.gesture = next;
    },
    refreshPointer: refreshCloneIndicators,
    captureViewport: (id) => surfaces.viewport.setPointerCapture(id),
    mask: startMaskInput,
    invalidateSmart: () => ++input.smartRequest,
    smartPending: () => input.smartPending,
    finishSmart,
    resize: startResize,
    pointTool: applyPointTool,
    text: placeText,
    sample(point) {
      if (input.tool === 'healing') input.healingSource = point;
      else input.source = point;
      input.sampling = false;
    },
    guide: updateGuide,
    overlay: renderOverlay,
    transform: startTransform,
    currentTransform: () => input.gesture,
    axis: () => input.hoverLock.axis,
    smart: smartSelect,
    wand,
    maskMode,
    drawing: startDrawing,
    say,
  });
}
