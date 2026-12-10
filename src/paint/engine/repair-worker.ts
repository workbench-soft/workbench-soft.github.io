type Request = {
  w: number;
  h: number;
  pixels: Uint8ClampedArray;
  coverage: Uint8ClampedArray;
  texture: boolean;
  blend: string;
};
type RepairPixels = Uint8ClampedArray<ArrayBuffer>;
type RepairWorker = {
  terminate(): void;
  onmessage: ((event: MessageEvent<unknown>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  onmessageerror: ((event: MessageEvent<unknown>) => void) | null;
  postMessage(request: Request, transfer: Transferable[]): void;
};

export function runRepairWorker(
  request: Request,
  signal: AbortSignal,
  createWorker: () => RepairWorker,
): Promise<RepairPixels> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('Repair cancelled.'));
      return;
    }
    let worker: RepairWorker | undefined;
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
        const reply = data as { result?: unknown; error?: unknown } | null;
        const { result, error } = reply ?? {};
        if (typeof error === 'string' && error && result === undefined) reject(new Error(error));
        else if (
          error === undefined &&
          result instanceof Uint8ClampedArray &&
          result.buffer instanceof ArrayBuffer &&
          result.byteLength === request.w * request.h * 4
        )
          resolve(result as RepairPixels);
        else reject(new Error('Local repair worker returned invalid pixels.'));
      };
      worker.onerror = worker.onmessageerror = () => {
        if (cleanup()) reject(new Error('Local repair worker failed.'));
      };
      worker.postMessage(request, [request.pixels.buffer as ArrayBuffer, request.coverage.buffer as ArrayBuffer]);
    } catch (error) {
      cleanup();
      reject(error);
    }
  });
}
