import { calculateAutoWork, type AutoWork, type AutoResult } from './color-correction-auto-job';

self.addEventListener('message', (event: MessageEvent<AutoWork>) => {
  let result: AutoResult | null = null;
  try {
    result = calculateAutoWork(event.data);
  } catch {
    // The UI retains the last successful draft and reports the failure.
  }
  self.postMessage(result);
});
