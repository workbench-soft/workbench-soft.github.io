import { photoMargin } from './color-correction-photo-region.js';
import { correctionMaskTile } from './color-correction-mask-tiles.js';
import { renderCorrectionRecordTile } from './color-correction-stack-render.js';
import { validateCorrectionStack, type CorrectionRecord } from './color-correction-stack.js';
import { validateCorrectionMask, type CorrectionMask } from './color-correction-mask.js';
import {
  checkedScopeTargetSize,
  measureDraftScopeRows,
  type ScopeDraft,
  type ScopeTargetGuard,
} from './color-correction-scope-target.js';

type LayerScopeTarget = ScopeTargetGuard & {
  source: HTMLCanvasElement;
  preceding: readonly CorrectionRecord[];
  mask?: CorrectionMask;
};

export async function measureLayerColorScopes(target: LayerScopeTarget, view: ScopeDraft) {
  target.assertCurrent();
  const { source } = target;
  const size = checkedScopeTargetSize(source);
  const preceding = target.preceding.length
    ? validateCorrectionStack({ version: 3, records: target.preceding }, size).records.filter(
        (record) => record.enabled,
      )
    : [];
  const mask = target.mask && validateCorrectionMask(target.mask, size);
  const ctx = source.getContext('2d');
  if (!ctx) throw new Error('Correction canvas unavailable.');
  return measureDraftScopeRows(
    size,
    {
      assertCurrent() {
        target.assertCurrent();
        if (source.width !== size.width || source.height !== size.height) throw new Error('Correction target changed.');
      },
      ...(target.yieldControl ? { yieldControl: target.yieldControl } : {}),
      readRows(firstRow, height) {
        const { width } = size;
        const region = { x: 0, y: firstRow, w: width, h: height };
        const sourcePixels = ctx.getImageData(0, firstRow, width, height).data;
        const pixels = preceding.length ? renderCorrectionRecordTile(sourcePixels, preceding, region) : sourcePixels;
        return { firstRow, width, height, pixels, ...(mask ? { mask: correctionMaskTile(mask, region) } : {}) };
      },
    },
    view,
    photoMargin(preceding),
  );
}
