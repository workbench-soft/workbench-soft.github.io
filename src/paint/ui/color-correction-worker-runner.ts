import { plainCorrectionObject } from '../engine/color-correction-schema';
import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import { createLatestColorQueue, type ColorWork } from './color-correction-worker-queue';

export function createColorWorkerRunner<V, R>(
  source: ColorScopeInput,
  calculate: (source: ColorScopeInput, view: V) => R,
  deliver: (view: V, result: R | null) => void,
  makeWorker: () => Worker,
  admit: (source: ColorScopeInput, view: V, value: unknown) => value is R,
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
        timer = setTimeout(fallback, 5000);
        worker.postMessage({ kind: 'calculate', work });
        return;
      } catch {
        fallback();
        return;
      }
    }
    timer = setTimeout(() => {
      const latest = queue.takeLatest(work.id);
      if (!latest) return;
      let result: R | null;
      try {
        result = calculate(source, latest.view);
      } catch {
        result = null;
      }
      queue.receive({ id: latest.id, result });
    }, 0);
  }

  try {
    const current = makeWorker();
    worker = current;
    current.onmessage = (event: MessageEvent<unknown>) => {
      const active = queue.current();
      if (disposed || worker !== current || !active) return;
      const reply = event.data;
      if (plainCorrectionObject(reply) && typeof reply.id === 'number' && Number.isSafeInteger(reply.id)) {
        if (reply.id > 0 && reply.id < active.id) return;
        if (reply.id === active.id && admit(source, active.view, reply.result)) {
          clearTimeout(timer);
          queue.receive({ id: active.id, result: reply.result });
          return;
        }
      }
      fallback();
    };
    current.onerror = (event) => {
      event.preventDefault();
      if (worker === current) fallback();
    };
    current.onmessageerror = () => {
      if (worker === current) fallback();
    };
    current.postMessage({ kind: 'source', source });
  } catch {
    fallback();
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
