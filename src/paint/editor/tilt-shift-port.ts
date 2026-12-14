import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { paintTiltShift, tiltShiftSize, type TiltShiftSettings } from '../engine/tilt-shift.js';
import { correctionUnavailable } from './color-correction-availability.js';
import { currentCorrectionRenderer, loadCorrectionRenderer } from './color-correction-renderer.js';
import { bindActive, documentState } from './document-capture.js';
import { publishCorrectionDisplay, settleOpacity } from './document-raster.js';
import { remember } from './document-reset.js';
import { activeLayer } from './document-state.js';
import { renderLayers } from './layer-presentation.js';
import { renderOverlay } from './selection-preview.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { makeCanvas } from './surfaces.js';

function unavailable() {
  if (shared.sharedEditor?.active) return 'shared' as const;
  const reason = correctionUnavailable();
  if (reason) return reason === 'selectionUnsupported' ? ('selection' as const) : reason;
  if (input.selected) return 'selection' as const;
  if (activeLayer().text) return 'lockedHidden' as const;
}

function openTiltShift() {
  const reason = unavailable();
  if (reason) return { reason };
  settleOpacity();
  const layer = activeLayer();
  const source = layer.canvas;
  const revision = model.documentRevisions.revision;
  const generation = model.documentRevisions.generation;
  const rasterVersion = input.smartImageVersion;
  const assertCurrent = () => {
    if (
      unavailable() ||
      activeLayer() !== layer ||
      model.documentRevisions.revision !== revision ||
      model.documentRevisions.generation !== generation ||
      input.smartImageVersion !== rasterVersion
    )
      throw new Error('Tilt Shift layer changed.');
  };
  return {
    session: {
      preview(target: HTMLCanvasElement, settings: TiltShiftSettings) {
        assertCurrent();
        paintTiltShift(target, source, tiltShiftSize(source.width, source.height, 480), settings, makeCanvas);
      },
      async apply(settings: TiltShiftSettings) {
        if (!settings.amount) return;
        assertCurrent();
        await loadCorrectionRenderer();
        assertCurrent();
        const before = documentState();
        const canvas = makeCanvas();
        let display: HTMLCanvasElement | undefined;
        let committed = false;
        try {
          paintTiltShift(canvas, source, source, settings, makeCanvas);
          const layers = model.layers.map((item) => (item === layer ? { ...layer, canvas } : item));
          const renderer = currentCorrectionRenderer();
          display = before.compositionCorrection
            ? await renderer.prepareCompositionCorrection(
                layers,
                surfaces.image,
                before.compositionCorrection,
                makeCanvas,
                assertCurrent,
              )
            : await renderer.prepareCorrectionDisplay(layers, surfaces.image, makeCanvas, assertCurrent);
          assertCurrent();
          publishCorrectionDisplay(display);
          model.layers = layers;
          committed = true;
          bindActive();
          if (input.tool === 'transform') input.transformBounds = surfaces.layerBounds.get(canvas) ?? null;
          remember(before);
          renderLayers();
          renderOverlay();
        } finally {
          if (display) display.width = display.height = 0;
          if (!committed) canvas.width = canvas.height = 0;
        }
      },
    },
  };
}

export type TiltShiftPort = typeof openTiltShift;
export type TiltShiftSession = NonNullable<ReturnType<TiltShiftPort>['session']>;

export function initializeTiltShiftPort() {
  registerPaintPort(document, 'tilt-shift', openTiltShift);
}
