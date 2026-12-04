import { dispatchSmartReply } from './smart-worker-dispatch.js';
import type { SmartPrompt, SmartSelectionEvents, SmartWorker } from './smart-selection-types.js';

export function createSmartSelectionJobs() {
  let worker: SmartWorker | null = null;
  let sentKey: string | null = null;
  let active: symbol | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  function finish() {
    clearTimeout(timer);
    timer = undefined;
    active = null;
  }
  function cancel() {
    finish();
    worker?.terminate();
    worker = null;
    sentKey = null;
  }
  function start(prompt: SmartPrompt, events: SmartSelectionEvents) {
    finish();
    const job = Symbol();
    active = job;
    const owns = () => active === job;
    const current = () => owns() && events.current();
    function failed(message: string) {
      if (!owns()) return;
      const valid = current();
      cancel();
      if (valid) events.failed(message);
    }
    try {
      const target = (worker ??= events.createWorker());
      target.onerror = (event) => {
        event.preventDefault();
        failed(event.message || 'Could not load the local AI model.');
      };
      target.onmessageerror = () => failed('Could not read the recognition result.');
      target.onmessage = ({ data }) => {
        dispatchSmartReply(data, prompt.id, current(), prompt.w, prompt.h, {
          progress: events.progress,
          error(message) {
            sentKey = null;
            finish();
            events.error(message);
          },
          invalidMask: () => failed('Unexpected mask size.'),
          result(mask, fallback) {
            finish();
            events.result(mask, fallback);
          },
        });
      };
      timer = setTimeout(() => failed('Recognition timed out.'), prompt.method === 'ai' ? 180000 : 15000);
      events.started();
      if (!current()) {
        if (owns()) finish();
        return;
      }
      if (sentKey === prompt.key) target.postMessage(prompt);
      else {
        const rgba = events.pixels();
        target.postMessage({ ...prompt, rgba }, [rgba.buffer]);
        sentKey = prompt.key;
      }
    } catch (error) {
      failed(error instanceof Error ? error.message : 'Could not start object recognition.');
    }
  }
  return { start, finish, cancel };
}
