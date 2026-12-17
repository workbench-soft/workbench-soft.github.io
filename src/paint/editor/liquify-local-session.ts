import { loadLiquifyRuntime } from './liquify-runtime-loader.js';
import { correctionUnavailable } from './color-correction-availability.js';
import { captureLayerRevision } from './color-correction-capture.js';
import { commitLocalLayerPatch } from './color-correction-apply.js';
import { settleOpacity } from './document-raster.js';
import { renderOverlay } from './selection-preview.js';
import { activeLayer } from './document-state.js';
import { context2D } from './dom.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { makeCanvas } from './surfaces.js';
import { currentV3Editor } from './shared-v3-editor-loader.js';
import type { createLiquifyPreviewSession } from '../engine/liquify-preview-session.js';
import type { CorrectionOpenReason } from '../ui/color-correction-panel-types.js';

export type EditorLiquifySession = ReturnType<typeof createLiquifyPreviewSession>;
type OpenResult = { session: EditorLiquifySession; reason?: never } | { session?: never; reason: CorrectionOpenReason };

// The consumer reads the detached preview without resizing or editing it.
// Once Apply succeeds, the document and its history own that canvas.
export async function openLiquify(): Promise<OpenResult> {
  const inRoom = Boolean(shared.sharedEditor?.active);
  const raster = () => shared.sharedEditor.commands?.raster;
  if (inRoom && !raster()) return { reason: 'sharedUnsupported' as const };
  const reason = correctionUnavailable();
  if (reason) return { reason };
  if (activeLayer().text) return { reason: 'lockedHidden' as const };
  settleOpacity();
  const { layer, assertCurrent: assertLayer } = captureLayerRevision();
  function assertCurrent() {
    if (Boolean(shared.sharedEditor?.active) !== inRoom || model.opacityTransaction.pending)
      throw new Error('Liquify target changed.');
    assertLayer();
    if (activeLayer().text) throw new Error('Liquify target changed.');
  }
  assertCurrent();
  const rasters = () => [context2D(layer.canvas), input.selected ? surfaces.mc : undefined] as const;
  if (inRoom) return currentV3Editor().openV3Liquify(raster, layer.layerKey, rasters, makeCanvas, assertCurrent);
  const { createLiquifyPreviewSession } = await loadLiquifyRuntime();
  assertCurrent();
  return {
    session: createLiquifyPreviewSession(...rasters(), {
      makeCanvas,
      assertCurrent,
      commit: (canvas, guard) => commitLocalLayerPatch(layer, { canvas }, guard),
      onCommitted(canvas) {
        if (input.tool === 'transform') input.transformBounds = surfaces.layerBounds.get(canvas) ?? null;
        renderOverlay();
      },
    }),
  };
}
