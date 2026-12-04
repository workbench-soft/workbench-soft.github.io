// Generated from src/paint/engine/neural-upscale-worker.ts. Do not edit directly.
import { readNeuralUpscaleReply } from './neural-upscale-protocol.js';
import { upscalePlan } from './upscale-plan.js';
export function startNeuralUpscaleWorker(worker, request, events) {
  const expected = upscalePlan(request.w, request.h, request.scale);
  let active = true;
  function dispose() {
    active = false;
    worker.onmessage = worker.onerror = worker.onmessageerror = null;
  }
  function current() {
    if (!active) return false;
    if (events.current()) return true;
    dispose();
    return false;
  }
  worker.onmessage = ({ data }) => {
    if (!current()) return;
    let reply;
    try {
      reply = readNeuralUpscaleReply(data, expected);
    } catch (error) {
      dispose();
      events.error(error instanceof Error ? error.message : 'The neural runtime returned an invalid response.');
      return;
    }
    if (reply.kind === 'progress') events.progress(reply.message, reply.value);
    else {
      dispose();
      if (reply.kind === 'result') events.result(reply.result);
      else events.error(reply.error);
    }
  };
  worker.onerror = worker.onmessageerror = () => {
    if (!current()) return;
    dispose();
    events.error('The neural runtime could not start. Try another browser or smaller image.');
  };
  try {
    worker.postMessage(request, [
      ...new Set([request.pixels.buffer, request.bytes, ...Object.values(request.runtime)]),
    ]);
  } catch (error) {
    dispose();
    throw error;
  }
  return dispose;
}
