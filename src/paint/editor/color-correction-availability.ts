import { getPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import type { EditorStatusPort } from '../collaboration/editor-status-types';
import type { CorrectionOpenReason } from '../ui/color-correction-panel-types';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { inpaint } from './state-inpaint.js';
import { upscale } from './state-upscale.js';
import { ui } from './state-ui.js';
import { activeLayer } from './document-state.js';

export function correctionUnavailable(target: 'layer' | 'composition' = 'layer'): CorrectionOpenReason | undefined {
  if (shared.sharedEditor?.active) {
    const status = getPaintPort(document, 'collaboration-status') as EditorStatusPort | undefined;
    if (status?.getSnapshot()?.role === 'viewer') return 'sharedReadOnly';
    const commands = shared.sharedEditor.commands?.correction;
    if (!commands) return 'sharedUnsupported';
    if (!commands.capture()) return 'busy';
  }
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
  if (target === 'composition') return;
  const layer = activeLayer();
  if (input.selected && (!input.selectionBounds || layer.colorCorrection)) return 'selectionUnsupported';
  if (!layer.visible || layer.locked) return 'lockedHidden';
}
