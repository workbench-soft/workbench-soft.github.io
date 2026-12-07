import {
  decodeCustomMissionReply,
  type CustomMissionJob,
  type CustomMissionVerdict,
  type CustomMissionOutcome,
  type CustomMissionSearchJob,
  type CustomMissionVerificationJob,
} from './custom-mission-worker-protocol.ts';
import type { CustomMissionSearchVerdict } from '../shared/machine-custom-alternative.ts';
import { customSearchCandidates } from '../shared/machine-custom-search-candidates.ts';
import { customTickLimit } from '../shared/machine-custom-time.ts';

export const CUSTOM_MISSION_JOB_TIMEOUT = 30_000;

function createWorker() {
  return new Worker(new URL('./custom-mission-worker.ts', import.meta.url), { type: 'module' });
}

// No main-thread fallback. Failure and cancellation leave the draft and construction intact.
export function runCustomMissionWorker(
  job: CustomMissionVerificationJob,
  signal: AbortSignal,
  makeWorker?: () => Worker,
): Promise<CustomMissionVerdict>;
export function runCustomMissionWorker(
  job: CustomMissionSearchJob,
  signal: AbortSignal,
  makeWorker?: () => Worker,
): Promise<CustomMissionSearchVerdict>;
export async function runCustomMissionWorker(
  job: CustomMissionJob,
  signal: AbortSignal,
  makeWorker = createWorker,
): Promise<CustomMissionOutcome> {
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
        else {
          const result = reply.result;
          const search =
            result.kind === 'alternative' || result.kind === 'no-alternative' || result.kind === 'search-trivial';
          if (search !== (job.kind === 'search')) throw Error('Unexpected mission worker outcome.');
          const limit = job.kind === 'draft' ? customTickLimit(job.draft.maxTicks) : job.attempt.challenge.maxTicks;
          if ('ticks' in result && result.ticks > limit)
            throw Error('Mission worker exceeded the selected time limit.');
          if (
            job.kind === 'search' &&
            result.kind === 'alternative' &&
            !customSearchCandidates(job.attempt.challenge, job.attempt.placed)[result.candidateIndex]
          )
            throw Error('Invalid nearby search candidate.');
          finish(() => resolve(result));
        }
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
