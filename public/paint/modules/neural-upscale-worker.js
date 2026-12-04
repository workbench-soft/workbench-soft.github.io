// Generated from src/paint/engine/neural-upscale-worker.ts. Do not edit directly.
export function startNeuralUpscaleWorker(worker, request, events) {
  worker.onmessage = ({ data }) => {
    if (!events.current()) return;
    if (data.error) events.error(data.error);
    else if (data.result) events.result(data.result);
    else events.progress(data.message, data.value);
  };
  worker.onerror = worker.onmessageerror = () => {
    if (!events.current()) return;
    events.error('The neural runtime could not start. Try another browser or smaller image.');
  };
  worker.postMessage(request, [request.pixels.buffer, request.bytes, ...Object.values(request.runtime)]);
}
