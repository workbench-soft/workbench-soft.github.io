import type { Point } from './types.js';
import { inpaint } from './state-inpaint.js';
import { input } from './state-input.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { view } from './state-view.js';
import { say, toolValue, value } from './tool-settings.js';
import { refreshModifierHints } from './pointer-modifiers.js';
import { setAdvancedField, setPropertyButton } from './properties.js';
import { finishSmart, refreshSmartCursor } from './smart-selection.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { clearMask, refreshSelectionHandles } from './selection-state.js';
import { allowSharedTool } from './shared-access.js';
import { cancelAi } from './inpaint-dialog.js';
import { activeLayer } from './document-state.js';
import { renderOverlay } from './selection-preview.js';
import { canvasLabel, toolStatus } from '../../../public/paint/modules/tool-presentation.js';

export function sampleSharedPresence(point: Point | null) {
  if (input.touches.size > 1) return shared.sharedPresence?.clear();
  const gesture = input.gesture;
  shared.sharedPresence?.sample(point, {
    tool: input.tool,
    drawing: Boolean(
      input.gesture &&
      ['brush', 'pencil', 'eraser', 'clone', 'smudge', 'spotHealing', 'healing', 'smoothing', 'dodge', 'burn', 'inpaintBrush', 'rect', 'ellipse', 'line', 'arrow'].includes(
        input.gesture.kind,
      ),
    ),
    width: gesture && 'width' in gesture ? gesture.width : value('size'),
    color: gesture && 'color' in gesture ? gesture.color : toolValue('color'),
    opacity: gesture && 'opacity' in gesture ? gesture.opacity : value('opacity') / 100,
    selection: input.selected ? input.selectionBounds : null,
  });
}

export function updateGuide() {
  ui.propertyPresentation.setTool(
    input.tool,
    input.selections.has(input.tool),
    input.shapes.has(input.tool),
    ui.altKey,
    ui.commandKey,
    input.sampling,
    input.tool === 'healing' ? input.healingSource : input.source,
  );
  refreshModifierHints();
  setPropertyButton('sample', {
    label: input.sampling ? 'Cancel source' : input.tool === 'healing' ? 'Set source' : 'Set anchor',
    pressed: input.sampling,
  });
  setPropertyButton('centerMoveLayer', { hidden: input.tool !== 'transform' });
  setAdvancedField('smartX', { max: String(surfaces.image.width - 1) });
  setAdvancedField('smartY', { max: String(surfaces.image.height - 1) });
  surfaces.stage.setAttribute('aria-label', canvasLabel(input.tool));
  refreshSmartCursor();
  refreshCloneIndicators();
  refreshSelectionHandles();
}

export function choose(t: string, temporary = false, announce = true): boolean {
  if (input.gesture || input.touches.size || (!temporary && input.altHeld && input.altReturnTool !== null))
    return false;
  if (!allowSharedTool(t, announce)) return false;
  if (!temporary) input.altReturnTool = null;
  if (!temporary) view.viewportMotion.stop();
  if (input.tool === 'inpaint' && t !== 'inpaint') {
    if (inpaint.aiDialog.open && inpaint.aiFloating) cancelAi();
    clearMask();
  }
  if (!temporary && !['transform', 'inpaint'].includes(t)) input.lastNonMoveTool = t;
  const keepRecognition =
    temporary &&
    input.smartPending &&
    ['smart', 'transform'].includes(input.tool) &&
    ['smart', 'transform'].includes(t);
  if (!keepRecognition) {
    input.smartRequest++;
    if (input.smartPending) finishSmart('Recognition cancelled.');
  }
  input.hoverLock.axis = null;
  if (!['smart', 'transform'].includes(t)) input.smartPickedLayer = null;
  input.tool = t;
  input.transformBounds =
    t === 'transform' ? input.selectionBounds || surfaces.layerBounds.get(activeLayer().canvas) || null : null;
  input.sampling = false;
  ui.toolPalettePort?.update(t, false);
  if (ui.cloneButton?.isConnected)
    for (const b of document.querySelectorAll<HTMLElement>('[data-tool]'))
      b.setAttribute('aria-pressed', String(b.dataset.tool === t));
  setPropertyButton('sample', { hidden: !['clone', 'healing'].includes(t) });
  if (announce) say(toolStatus(t, input.selections.has(t), input.shapes.has(t)));
  updateGuide();
  renderOverlay();
  if (shared.sharedPresence) sampleSharedPresence(shared.sharedPresence.port.getLocal().cursor);
  return true;
}
