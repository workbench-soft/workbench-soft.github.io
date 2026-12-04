import type { dispatchSmartReply } from './smart-worker-dispatch.js';

export type SmartPrompt = { id: number; key: string; w: number; h: number; x: number; y: number; method: string };
type Reply = Parameters<typeof dispatchSmartReply>[0];
export type SmartWorker = {
  onmessage: ((event: MessageEvent<Reply>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  onmessageerror: (() => void) | null;
  postMessage(request: SmartPrompt & { rgba?: Uint8ClampedArray<ArrayBuffer> }, transfer?: Transferable[]): void;
  terminate(): void;
};
export type SmartSelectionEvents = {
  current(): boolean;
  createWorker(): SmartWorker;
  pixels(): Uint8ClampedArray<ArrayBuffer>;
  started(): void;
  progress(message: string): void;
  error(message: string): void;
  failed(message: string): void;
  result(mask: Uint8Array, fallback?: boolean): void;
};
