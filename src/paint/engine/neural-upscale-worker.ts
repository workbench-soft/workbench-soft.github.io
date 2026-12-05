import { readNeuralUpscaleReply, type NeuralUpscaleResult } from './neural-upscale-protocol.js';
import { upscalePlan } from './upscale-plan.js';

type Request = {
  model: unknown;
  bytes: ArrayBuffer;
  runtime: Record<string, ArrayBuffer>;
  pixels: Uint8ClampedArray<ArrayBuffer>;
  w: number;
  h: number;
  scale: number;
};
type WorkerPort = {
  onmessage: ((event: MessageEvent<unknown>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  onmessageerror: ((event: MessageEvent<unknown>) => void) | null;
  postMessage(request: Request, transfer: Transferable[]): void;
};
type Events = {
  current(): boolean;
  error(message: string): void;
  result(result: NeuralUpscaleResult): void;
  progress(message: string | undefined, value: number | undefined): void;
};

export function startNeuralUpscaleWorker(worker: WorkerPort, request: Request, events: Events) {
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
