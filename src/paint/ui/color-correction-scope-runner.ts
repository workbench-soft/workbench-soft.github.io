import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import { calculateScopePreview, type ScopeResult, type ScopeView } from './color-correction-scope-job';
import { createColorWorkerRunner } from './color-correction-worker-runner';
import { admitScopeResult } from './color-correction-worker-replies';

export function createScopeRunner(
  source: ColorScopeInput,
  deliver: (view: ScopeView, result: ScopeResult | null) => void,
) {
  return createColorWorkerRunner(
    source,
    calculateScopePreview,
    deliver,
    () => new Worker(new URL('./color-correction-scope.worker.ts', import.meta.url), { type: 'module' }),
    admitScopeResult,
  );
}
