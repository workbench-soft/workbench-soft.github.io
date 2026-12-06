import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import {
  calculateScopePreview,
  type ScopeReply,
  type ScopeResult,
  type ScopeView,
  type ScopeWork,
} from './color-correction-scope-job';
import { createLatestScopeQueue } from './color-correction-scope-queue';

export function createScopeRunner(
  source: ColorScopeInput,
  deliver: (view: ScopeView, result: ScopeResult | null) => void,
) {
  let worker: Worker | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;
  const queue = createLatestScopeQueue(dispatch, deliver);

  function fallback() {
    if (disposed) return;
    clearTimeout(timer);
    worker?.terminate();
    worker = undefined;
    const current = queue.current();
    if (current) dispatch(current);
  }
  function dispatch(work: ScopeWork) {
    if (worker) {
      try {
        worker.postMessage({ kind: 'calculate', work });
        timer = setTimeout(fallback, 5000);
        return;
      } catch {
        fallback();
        return;
      }
    }
    timer = setTimeout(() => {
      let result: ScopeResult | null;
      try {
        result = calculateScopePreview(source, work.view);
      } catch {
        result = null;
      }
      queue.receive({ id: work.id, result });
    }, 0);
  }

  try {
    worker = new Worker(new URL('./color-correction-scope.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<ScopeReply>) => {
      if (disposed || queue.current()?.id !== event.data.id) return;
      clearTimeout(timer);
      queue.receive(event.data);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      if (worker) fallback();
    };
    worker.onmessageerror = () => {
      if (worker) fallback();
    };
    worker.postMessage({ kind: 'source', source });
  } catch {
    fallback();
  }

  return {
    request: queue.request,
    dispose() {
      disposed = true;
      queue.dispose();
      clearTimeout(timer);
      worker?.terminate();
      worker = undefined;
    },
  };
}
