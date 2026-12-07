import { prepareCompositionCorrection } from './color-correction-composition.js';
import { planCompositionRecord, type CompositionOpenOptions } from './color-correction-composition-target.js';
import type { CorrectionStack } from './color-correction-stack.js';

type Size = { width: number; height: number };
type Layer = Parameters<typeof prepareCompositionCorrection>[0][number];

// Capture the actual post-blend target, excluding the active and later
// document records. Auto can analyze the same original on every rerun.
export async function captureCompositionCorrectionTarget(
  layers: readonly Layer[],
  size: Size,
  source: CorrectionStack | undefined,
  makeCanvas: () => HTMLCanvasElement,
  assertCurrent: () => void,
  options: CompositionOpenOptions = {},
) {
  assertCurrent();
  const plan = planCompositionRecord(source, size, options);
  const staged = await prepareCompositionCorrection(layers, size, plan.preceding, makeCanvas, assertCurrent);
  let preview: HTMLCanvasElement | undefined;
  try {
    assertCurrent();
    const scale = Math.min(1, 512 / Math.max(staged.width, staged.height));
    const width = Math.max(1, Math.round(staged.width * scale));
    const height = Math.max(1, Math.round(staged.height * scale));
    preview = makeCanvas();
    preview.width = width;
    preview.height = height;
    const ctx = preview.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Correction canvas unavailable.');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(staged, 0, 0, width, height);
    const pixels = ctx.getImageData(0, 0, width, height).data;
    assertCurrent();
    return { ...plan, targetKind: 'composition' as const, preview: { width, height, pixels }, assertCurrent };
  } finally {
    // Neither temporary backing surface belongs to the document or history.
    staged.width = staged.height = 0;
    if (preview) preview.width = preview.height = 0;
  }
}
