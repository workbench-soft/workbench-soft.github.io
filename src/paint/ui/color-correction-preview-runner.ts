import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import { calculatePreviewFrames, type PreviewPixels, type PreviewRequest } from './color-correction-preview-job';
import { createColorWorkerRunner } from './color-correction-worker-runner';
import { admitPreviewPixels } from './color-correction-worker-replies';

export function createPreviewRunner(
  source: ColorScopeInput,
  deliver: (view: PreviewRequest, result: PreviewPixels | null) => void,
) {
  return createColorWorkerRunner(
    source,
    calculatePreviewFrames,
    deliver,
    () => new Worker(new URL('./color-correction-preview.worker.ts', import.meta.url), { type: 'module' }),
    admitPreviewPixels,
  );
}
