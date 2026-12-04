type Request = {
  model: unknown;
  bytes: ArrayBuffer;
  runtime: Record<string, ArrayBuffer>;
  pixels: Uint8ClampedArray<ArrayBuffer>;
  w: number;
  h: number;
  scale: number;
};
type Result = { width: number; height: number; pixels: Uint8ClampedArray<ArrayBuffer> };
type Reply = { error?: string; result?: Result; message?: string; value?: number };
type WorkerPort = {
  onmessage: ((event: MessageEvent<Reply>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  onmessageerror: ((event: MessageEvent<unknown>) => void) | null;
  postMessage(request: Request, transfer: Transferable[]): void;
};
type Events = {
  current(): boolean;
  error(message: string): void;
  result(result: Result): void;
  progress(message: string | undefined, value: number | undefined): void;
};

export function startNeuralUpscaleWorker(worker: WorkerPort, request: Request, events: Events) {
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
