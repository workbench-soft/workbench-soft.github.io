import { dispatchSmartReply, smartPromptGeometry } from './smart-worker-dispatch.js';
import { createSmartWorkerSession } from './smart-worker-session.js';
import type { SmartPoint, SmartResult, SmartSessionPorts, SmartWorker } from './smart-selection-session-types.js';

export function createSmartSelectionSession<Timer>(ports: SmartSessionPorts<Timer>) {
  const workers = createSmartWorkerSession(ports.worker);
  let timer: Timer | null = null;
  let active: number | null = null;
  function clearTimer() {
    if (timer !== null) ports.clearTimer(timer);
    timer = null;
  }
  function finish(message: string) {
    clearTimer();
    active = null;
    ports.pending(false);
    ports.finish(message);
  }
  function reset() {
    clearTimer();
    active = null;
    workers.reset();
  }
  function start(point: SmartPoint, w: number, h: number, method: string, result: SmartResult) {
    const id = ports.nextRequest();
    const { version, layerId } = ports.read();
    const key = version + ':' + layerId;
    const { pw, ph, x, y } = smartPromptGeometry(point, w, h);
    active = id;
    let worker: SmartWorker | null = null;
    const owns = () => active === id && workers.current() === worker;
    const valid = () => {
      const state = ports.read();
      return (
        owns() &&
        state.request === id &&
        state.version === version &&
        state.layerId === layerId &&
        ['smart', 'transform'].includes(state.tool) &&
        !state.gesture
      );
    };
    function failed(message: string) {
      if (!owns()) return;
      const current = valid();
      reset();
      if (!current) return;
      finish('Recognition failed. Retry or use Magic Wand.');
      ports.say('Smart selection unavailable: ' + message + ' You can retry or use Magic Wand.');
    }
    try {
      worker = workers.acquire();
      worker.onerror = (event) => {
        event.preventDefault();
        failed(event.message || 'Could not load the local AI model.');
      };
      worker.onmessageerror = () => failed('Could not read the recognition result.');
      worker.onmessage = ({ data }) =>
        dispatchSmartReply(data, id, valid(), pw, ph, {
          progress(message) {
            ports.progress(message);
            ports.say(message);
          },
          error(message) {
            workers.invalidatePixels();
            finish('Recognition failed. Try again.');
            ports.say('Smart selection: ' + message + ' Try again or use Magic Wand.');
          },
          invalidMask: () => failed('Unexpected mask size.'),
          result(coverage, fallback) {
            finish('Object selected.');
            result(coverage, pw, ph, fallback);
          },
        });
      clearTimer();
      timer = ports.schedule(
        () => {
          if (valid()) failed('Recognition timed out.');
        },
        method === 'ai' ? 180000 : 15000,
      );
      ports.pending(true);
      ports.progress('Identifying object…');
      ports.say(method === 'ai' ? 'Identifying object with local AI…' : 'Finding object and nearby strokes…');
      workers.send({ id, key, w: pw, h: ph, x, y, method }, () => ports.pixels(pw, ph));
    } catch (error) {
      failed(error instanceof Error ? error.message : 'Could not start object recognition.');
    }
  }
  return {
    start,
    finish,
    reset,
    cancel() {
      ports.nextRequest();
      reset();
      finish('Recognition cancelled.');
      ports.say('Recognition cancelled. Previous selection preserved.');
    },
  };
}
