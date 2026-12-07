import type { ColorCorrectionPanelSession } from '../ui/color-correction-panel-types.js';
import type { LayerColorCorrection } from './color-correction-layer.js';
import type { CorrectionMask } from './color-correction-mask.js';
import type { CorrectionStack } from './color-correction-stack.js';
import { correctionRecords } from './color-correction-stack-ops.js';
import { measureLayerColorScopes } from './color-correction-layer-scopes.js';
import { measureCompositionColorScopes } from './color-correction-composition-scopes.js';
import { withFullScopeSession } from './color-correction-full-scope-session.js';

type LayerTarget = {
  layer: { canvas: HTMLCanvasElement; colorCorrection?: LayerColorCorrection };
  mask?: CorrectionMask;
  index: number;
  assertCurrent: () => void;
};
type CompositionTarget = {
  before: { width: number; height: number; layers: Parameters<typeof measureCompositionColorScopes>[0]['layers'] };
  preceding?: CorrectionStack;
  assertCurrent: () => void;
};

export function attachLayerFullScopeSession(session: ColorCorrectionPanelSession, target: LayerTarget) {
  const source = target.layer.canvas;
  const size = { width: source.width, height: source.height };
  const preceding = correctionRecords(target.layer.colorCorrection).slice(0, target.index);
  const mask = target.mask;
  return withFullScopeSession(
    session,
    size,
    () => {
      target.assertCurrent();
      if (source !== target.layer.canvas || source.width !== size.width || source.height !== size.height)
        throw new Error('Correction target changed.');
    },
    (view, assertCurrent) => measureLayerColorScopes({ source, preceding, mask, assertCurrent }, view),
  );
}

export function attachCompositionFullScopeSession(
  session: ColorCorrectionPanelSession,
  target: CompositionTarget,
  makeCanvas: () => HTMLCanvasElement,
) {
  const { width, height, layers } = target.before;
  const size = { width, height };
  const preceding = target.preceding;
  return withFullScopeSession(session, size, target.assertCurrent, (view, assertCurrent) =>
    measureCompositionColorScopes({ layers, size, preceding, makeCanvas, assertCurrent }, view),
  );
}
