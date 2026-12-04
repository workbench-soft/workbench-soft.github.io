import type { TransformGesture as CoreTransform } from '../engine/transform-command-types.js';
import type { Point, EditorGesture, DocumentSnapshot } from './types.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { allowSharedTool, beginSharedEdit } from './shared-access.js';
import { moveTransform } from './transform-snap.js';
import { syncTemporaryTool } from './temporary-tools.js';
import { say } from './tool-settings.js';
import { restore } from './document-restore.js';
import { clearMask } from './selection-state.js';
import { selectLayer } from './layer-actions.js';
import { choose } from './tool-palette.js';
import { remember } from './document-reset.js';
import { renderLayers } from './layer-presentation.js';
import { activeLayer } from './document-state.js';
import { renderOverlay } from './selection-preview.js';
import { resizeViewport } from './viewport-navigation.js';
import { transformKeyboardCommand } from '../engine/transform-keyboard-command.js';
import { runImmediateTransform } from '../engine/transform-immediate.js';
import { centerTransformLayer } from '../engine/transform-center-command.js';
import { finishLayerTransform } from '../engine/transform-lifecycle.js';

export function moveKeyboard(e: KeyboardEvent) {
  if (!allowSharedTool('transform')) return false;
  return transformKeyboardCommand<DocumentSnapshot>(
    e,
    {
      tool: input.tool,
      canvasTarget: e.target === surfaces.stage,
      gesture: Boolean(input.gesture),
      touching: input.touches.size > 0,
      space: input.space,
      recognizing: input.smartPending,
      loading: model.loadingProject,
    },
    input.transformSources,
    { consume: () => e.preventDefault(), run: runKeyboardTransform },
  );
}

export function runKeyboardTransform(g: CoreTransform<DocumentSnapshot>, end: Point) {
  if (!beginSharedEdit()) return;
  runImmediateTransform(g, end, {
    set: (next) => {
      input.gesture = next;
    },
    move: moveTransform,
    finish: finishTransform,
    syncTool: syncTemporaryTool,
    say,
  });
}

export function centerMoveLayer() {
  if (!allowSharedTool('transform')) return;
  centerTransformLayer<DocumentSnapshot>(
    {
      tool: input.tool,
      gesture: Boolean(input.gesture),
      loading: model.loadingProject,
      width: surfaces.image.width,
      height: surfaces.image.height,
    },
    input.transformSources,
    { run: runKeyboardTransform, focus: () => surfaces.stage.focus({ preventScroll: true }) },
  );
}

export function finishTransform(g: EditorGesture, cancel: boolean) {
  if (g.kind !== 'transform') return;
  finishLayerTransform(g, cancel, {
    restore,
    clearMask,
    selectLayer,
    shouldReturnToSmart: () => input.altReturnTool === null,
    chooseSmart: () => choose('smart'),
    remember,
    renderLayers,
    say,
    refreshBounds() {
      input.transformBounds = input.selectionBounds ?? surfaces.layerBounds.get(activeLayer().canvas) ?? null;
    },
    renderOverlay,
    resizeViewport,
  });
  if (cancel || !g.changed) shared.sharedDocumentEdits.cancel();
}
