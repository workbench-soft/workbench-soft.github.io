import {
  decodeCustomMissionReply,
  type CustomMissionJob,
  type CustomMissionVerdict,
} from './custom-mission-worker-protocol.ts';

export const CUSTOM_MISSION_JOB_TIMEOUT = 30_000;

function createWorker() {
  return new Worker(new URL('./custom-mission-worker.ts', import.meta.url), { type: 'module' });
}

// No main-thread fallback. Failure and cancellation leave the draft and construction intact.
export async function runCustomMissionWorker(
  job: CustomMissionJob,
  signal: AbortSignal,
  makeWorker = createWorker,
): Promise<CustomMissionVerdict> {
  signal.throwIfAborted();
  const worker = makeWorker();
  return new Promise((resolve, reject) => {
    let settled = false;
    function finish(work: () => void) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
      worker.terminate();
      work();
    }
    function abort() {
      finish(() => reject(signal.reason));
    }
    const timer = setTimeout(
      () => finish(() => reject(Error('Local verification timed out. Your construction is unchanged.'))),
      CUSTOM_MISSION_JOB_TIMEOUT,
    );
    signal.addEventListener('abort', abort, { once: true });
    worker.addEventListener('message', (event: MessageEvent<unknown>) => {
      if (settled) return;
      try {
        const reply = decodeCustomMissionReply(event.data);
        if (reply.type === 'error') finish(() => reject(Error(reply.message)));
        else finish(() => resolve(reply.result));
      } catch (error) {
        finish(() => reject(error));
      }
    });
    worker.addEventListener('error', () => {
      finish(() => reject(Error('Mission worker failed. Reload and try again.')));
    });
    worker.addEventListener('messageerror', () => {
      finish(() => reject(Error('Mission worker response could not be read.')));
    });
    try {
      signal.throwIfAborted();
      worker.postMessage(job, []);
    } catch (error) {
      finish(() => reject(error));
    }
  });
}
