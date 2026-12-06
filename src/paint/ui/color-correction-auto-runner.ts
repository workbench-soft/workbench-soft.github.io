import { calculateAutoWork, type AutoResult, type AutoWork } from './color-correction-auto-job';

type WorkerPort = Pick<Worker, 'postMessage' | 'terminate' | 'onmessage' | 'onmessageerror' | 'onerror'>;

export function startAutoCorrection(
  work: AutoWork,
  deliver: (result: AutoResult | null) => void,
  makeWorker: () => WorkerPort = () =>
    new Worker(new URL('./color-correction-auto.worker.ts', import.meta.url), { type: 'module' }),
) {
  let worker: WorkerPort | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let closed = false;
  let fallingBack = false;

  function releaseWorker() {
    if (!worker) return;
    const current = worker;
    worker = undefined;
    current.onmessage = current.onmessageerror = current.onerror = null;
    current.terminate();
  }

  function cancel() {
    closed = true;
    clearTimeout(timer);
    releaseWorker();
  }

  function finish(result: AutoResult | null) {
    if (closed) return;
    cancel();
    deliver(result);
  }

  function fallback() {
    if (closed || fallingBack) return;
    fallingBack = true;
    clearTimeout(timer);
    releaseWorker();
    timer = setTimeout(() => {
      let result: AutoResult | null = null;
      try {
        result = calculateAutoWork(work);
      } catch {
        // Keep the draft on analysis failure.
      }
      finish(result);
    }, 0);
  }

  try {
    worker = makeWorker();
    worker.onmessage = (event: MessageEvent<AutoResult | null>) => finish(event.data);
    worker.onerror = (event) => {
      event.preventDefault();
      fallback();
    };
    worker.onmessageerror = fallback;
    timer = setTimeout(fallback, 5000);
    worker.postMessage(work);
  } catch {
    fallback();
  }

  return cancel;
}
