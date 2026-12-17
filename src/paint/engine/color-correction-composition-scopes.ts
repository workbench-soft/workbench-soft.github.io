import { photoMargin } from './color-correction-photo-region.js';
import { renderCorrectionLayers } from './color-correction-layer-render.js';
import { validateLayerCorrection } from './color-correction-layer.js';
import { validateCompositionStack } from './color-correction-composition-stack.js';
import { renderCorrectionRecordTile } from './color-correction-stack-render.js';
import {
  checkedScopeTargetSize,
  measureDraftScopeRows,
  type ScopeDraft,
  type ScopeTargetGuard,
} from './color-correction-scope-target.js';
import type { CorrectionStack } from './color-correction-stack.js';

type Layer = Parameters<typeof renderCorrectionLayers>[2][number];
type CompositionScopeTarget = ScopeTargetGuard & {
  layers: readonly Layer[];
  size: { width: number; height: number };
  preceding?: CorrectionStack;
  makeCanvas: () => HTMLCanvasElement;
};

export async function measureCompositionColorScopes(target: CompositionScopeTarget, view: ScopeDraft) {
  target.assertCurrent();
  const size = checkedScopeTargetSize(target.size);
  const layers = target.layers.map((layer) => ({
    ...layer,
    ...(layer.colorCorrection ? { colorCorrection: validateLayerCorrection(layer.colorCorrection, size) } : {}),
  }));
  const preceding = target.preceding
    ? validateCompositionStack(target.preceding, size).records.filter((record) => record.enabled)
    : [];
  let stripCanvas: HTMLCanvasElement | undefined;
  let scratch: HTMLCanvasElement | undefined;
  try {
    return await measureDraftScopeRows(
      size,
      {
        assertCurrent: target.assertCurrent,
        ...(target.yieldControl ? { yieldControl: target.yieldControl } : {}),
        readRows(firstRow, height) {
          const { width } = size;
          const canvas = (stripCanvas ??= target.makeCanvas());
          if (canvas.width !== width) canvas.width = width;
          if (canvas.height !== height) canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Correction canvas unavailable.');
          // The existing compositor works in document coordinates. Only the destination
          // is translated; source sampling, clipping, masks and blend modes stay exact.
          ctx.setTransform(1, 0, 0, 1, 0, -firstRow);
          const region = { x: 0, y: firstRow, w: width, h: height };
          renderCorrectionLayers(ctx, size, layers, () => (scratch ??= target.makeCanvas()), region);
          let tile = ctx.getImageData(0, 0, width, height);
          if (preceding.length) {
            tile.data.set(renderCorrectionRecordTile(tile.data, preceding, region));
            // Match the actual composition canvas's alpha premultiplication roundtrip.
            ctx.putImageData(tile, 0, 0);
            tile = ctx.getImageData(0, 0, width, height);
          }
          return { firstRow, width, height, pixels: tile.data };
        },
      },
      view,
      photoMargin(preceding),
    );
  } finally {
    if (stripCanvas) stripCanvas.width = stripCanvas.height = 0;
    if (scratch) scratch.width = scratch.height = 0;
  }
}
