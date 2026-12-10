// Generated from src/paint/engine/repair-worker.ts. Do not edit directly.
export function runRepairWorker(request, signal, createWorker) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('Repair cancelled.'));
      return;
    }
    let worker;
    const cleanup = () => {
      const current = worker;
      if (!current) return false;
      worker = undefined;
      current.onmessage = current.onerror = current.onmessageerror = null;
      signal.removeEventListener('abort', cancel);
      current.terminate();
      return true;
    };
    const cancel = () => {
      if (cleanup()) reject(new Error('Repair cancelled.'));
    };
    try {
      worker = createWorker();
      if (signal.aborted) return cancel();
      signal.addEventListener('abort', cancel, { once: true });
      worker.onmessage = ({ data }) => {
        if (!cleanup()) return;
        const reply = data;
        const { result, error } = reply ?? {};
        if (typeof error === 'string' && error && result === undefined) reject(new Error(error));
        else if (
          error === undefined &&
          result instanceof Uint8ClampedArray &&
          result.buffer instanceof ArrayBuffer &&
          result.byteLength === request.w * request.h * 4
        )
          resolve(result);
        else reject(new Error('Local repair worker returned invalid pixels.'));
      };
      worker.onerror = worker.onmessageerror = () => {
        if (cleanup()) reject(new Error('Local repair worker failed.'));
      };
      worker.postMessage(request, [request.pixels.buffer, request.coverage.buffer]);
    } catch (error) {
      cleanup();
      reject(error);
    }
  });
}
