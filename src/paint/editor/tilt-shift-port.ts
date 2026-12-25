import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { correctionUnavailable } from './color-correction-availability.js';
import { captureLayerRevision } from './color-correction-capture.js';
import { commitLocalLayerPatch } from './color-correction-apply.js';
import { replaceActive, settleOpacity } from './document-raster.js';
import { activeLayer } from './document-state.js';
import { changeLayers } from './layer-edit.js';
import { renderOverlay } from './selection-preview.js';
import { input } from './state-input.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';

// Only a version 3 room can save complete layer pixels beside its corrections.
function roomRefuses() {
  if (!shared.sharedEditor?.active) return false;
  const { commands } = shared.sharedEditor;
  return !commands?.correction || !commands.document;
}

function applyShared(canvas: HTMLCanvasElement) {
  changeLayers(() => replaceActive({ canvas }));
  if (activeLayer().canvas !== canvas) throw new Error('The shared project did not take the result.');
}

function openTiltShift() {
  if (roomRefuses()) return { reason: 'shared' as const };
  if (input.selected) return { reason: 'selection' as const };
  const reason = correctionUnavailable();
  if (reason) return { reason };
  if (activeLayer().text) return { reason: 'lockedHidden' as const };
  settleOpacity();
  const inRoom = Boolean(shared.sharedEditor?.active);
  const { layer, assertCurrent } = captureLayerRevision();
  const source = layer.canvas;
  function assertSame() {
    if (Boolean(shared.sharedEditor?.active) !== inRoom) throw new Error('Correction target changed.');
    assertCurrent();
  }
  return {
    session: {
      source,
      async apply(canvas: HTMLCanvasElement) {
        assertSame();
        if (inRoom) applyShared(canvas);
        else await commitLocalLayerPatch(layer, { canvas }, assertSame);
        if (input.tool === 'transform') input.transformBounds = surfaces.layerBounds.get(canvas) ?? null;
        renderOverlay();
      },
    },
  };
}

export type TiltShiftPort = typeof openTiltShift;
export type TiltShiftSession = NonNullable<ReturnType<TiltShiftPort>['session']>;

export function initializeTiltShiftPort() {
  registerPaintPort(document, 'tilt-shift', openTiltShift);
}
