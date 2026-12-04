type Request = {
  w: number;
  h: number;
  pixels: Uint8ClampedArray;
  coverage: Uint8ClampedArray;
  texture: boolean;
  blend: string;
};
type Reply = { result: Uint8ClampedArray<ArrayBuffer>; error?: string };
type RepairWorker = {
  terminate(): void;
  onmessage: ((event: MessageEvent<Reply>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  onmessageerror: ((event: MessageEvent<unknown>) => void) | null;
  postMessage(request: Request, transfer: Transferable[]): void;
};

export function runRepairWorker(
  request: Request,
  signal: AbortSignal,
  createWorker: () => RepairWorker,
): Promise<Reply['result']> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('Repair cancelled.'));
      return;
    }
    let worker: RepairWorker | undefined;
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
      worker.postMessage(request, [request.pixels.buffer as ArrayBuffer, request.coverage.buffer as ArrayBuffer]);
    } catch (error) {
      cleanup();
      reject(error);
    }
  });
}
