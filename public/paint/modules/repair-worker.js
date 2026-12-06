// Generated from src/paint/engine/repair-worker.ts. Do not edit directly.
export function runRepairWorker(request, signal, createWorker) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('Repair cancelled.'));
      return;
    }
    let worker;
    const cleanup = () => {
      worker?.terminate();
      signal.removeEventListener('abort', cancel);
    };
    const cancel = () => {
      cleanup();
      reject(new Error('Repair cancelled.'));
    };
    try {
      worker = createWorker();
      signal.addEventListener('abort', cancel, { once: true });
      worker.onmessage = ({ data }) => {
        cleanup();
        if (data.error) reject(new Error(data.error));
        else resolve(data.result);
      };
      worker.onerror = worker.onmessageerror = () => {
        cleanup();
        reject(new Error('Local repair worker failed.'));
      };
      worker.postMessage(request, [request.pixels.buffer, request.coverage.buffer]);
    } catch (error) {
      cleanup();
      reject(error);
    }
  });
}
