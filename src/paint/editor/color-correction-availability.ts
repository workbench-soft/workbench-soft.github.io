import type { CorrectionOpenReason } from '../ui/color-correction-panel-types';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { inpaint } from './state-inpaint.js';
import { upscale } from './state-upscale.js';
import { ui } from './state-ui.js';
import { activeLayer } from './document-state.js';

export function correctionUnavailable(): CorrectionOpenReason | undefined {
  if (shared.sharedEditor?.active) return 'sharedUnsupported';
  if (
    !model.layers.length ||
    input.gesture ||
    input.touches.size ||
    input.smartPending ||
    model.loadingProject ||
    shared.sharedHold ||
    shared.sharedDocumentEdits.pending ||
    inpaint.aiRequest ||
    inpaint.aiDialog.open ||
    upscale.upscaleDialog.open ||
    ui.exporter.isOpen()
  )
    return 'busy';
  if (input.selected) return 'selectionUnsupported';
  const layer = activeLayer();
  if (!layer.visible || layer.locked) return 'lockedHidden';
}
