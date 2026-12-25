import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import { calculatePreviewFrames, type PreviewPixels, type PreviewRequest } from './color-correction-preview-job';
import { createColorWorkerRunner } from './color-correction-worker-runner';
import { admitPreviewPixels } from './color-correction-worker-replies';

const startWorker = () =>
  new Worker(new URL('./color-correction-preview.worker.ts', import.meta.url), { type: 'module' });

// Delivers every finished frame. A slider can move faster than one render, and the preview still follows it.
export function createPreviewRunner(
  source: ColorScopeInput,
  deliver: (view: PreviewRequest, result: PreviewPixels | null) => void,
  makeWorker = startWorker,
) {
  let active: PreviewRequest | undefined;
  let waiting: PreviewRequest | undefined;
  const runner = createColorWorkerRunner<PreviewRequest, PreviewPixels>(
    source,
    (input, view) => {
      // The CPU fallback blocks the page, so it renders only the newest view.
      active = waiting ?? view;
      waiting = undefined;
      return calculatePreviewFrames(input, active);
    },
    (view, result) => {
      const completed = active ?? view;
      active = waiting;
      waiting = undefined;
      if (active) runner.request(active);
      deliver(completed, result);
    },
    makeWorker,
    admitPreviewPixels,
  );
  return {
    request(view: PreviewRequest) {
      if (active) waiting = view;
      else runner.request((active = view));
    },
    dispose: runner.dispose,
  };
}
