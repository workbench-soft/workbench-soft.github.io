import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import { createLatestColorQueue, type ColorReply, type ColorWork } from './color-correction-worker-queue';

export function createColorWorkerRunner<V, R>(
  source: ColorScopeInput,
  calculate: (source: ColorScopeInput, view: V) => R,
  deliver: (view: V, result: R | null) => void,
  makeWorker: () => Worker,
) {
  let worker: Worker | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;
  const queue = createLatestColorQueue<V, R>(dispatch, deliver);

  function releaseWorker() {
    const current = worker;
    worker = undefined;
    if (current) {
      current.onmessage = current.onmessageerror = current.onerror = null;
      current.terminate();
    }
  }

  function fallback() {
    if (disposed || !worker) return;
    clearTimeout(timer);
    releaseWorker();
    const current = queue.current();
    if (current) dispatch(current);
  }

  function dispatch(work: ColorWork<V>) {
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
      let result: R | null;
      try {
        result = calculate(source, work.view);
      } catch {
        result = null;
      }
      queue.receive({ id: work.id, result });
    }, 0);
  }

  try {
    worker = makeWorker();
    worker.onmessage = (event: MessageEvent<ColorReply<R>>) => {
      if (disposed || !worker || queue.current()?.id !== event.data.id) return;
      clearTimeout(timer);
      queue.receive(event.data);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      fallback();
    };
    worker.onmessageerror = fallback;
    worker.postMessage({ kind: 'source', source });
  } catch {
    releaseWorker();
  }

  return {
    request: queue.request,
    dispose() {
      disposed = true;
      queue.dispose();
      clearTimeout(timer);
      releaseWorker();
    },
  };
}
