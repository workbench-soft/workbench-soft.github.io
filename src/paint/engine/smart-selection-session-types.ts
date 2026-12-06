import type { dispatchSmartReply } from './smart-worker-dispatch.js';

export type SmartPoint = { x: number; y: number };
export type SmartPrompt = {
  id: number;
  key: string;
  w: number;
  h: number;
  x: number;
  y: number;
  method: string;
  rgba?: Uint8ClampedArray<ArrayBuffer>;
};
export type SmartWorker = {
  onmessage: ((event: MessageEvent<Parameters<typeof dispatchSmartReply>[0]>) => void) | null;
  onerror: ((event: Pick<ErrorEvent, 'message' | 'preventDefault'>) => void) | null;
  onmessageerror: (() => void) | null;
  terminate(): void;
  postMessage(prompt: SmartPrompt, transfer?: Transferable[]): void;
};
export type SmartContext = { request: number; version: number; layerId: number; tool: string; gesture: boolean };
export type SmartResult = (coverage: Uint8Array, width: number, height: number, fallback?: boolean) => void;
export type SmartSessionPorts<Timer> = {
  read(): SmartContext;
  nextRequest(): number;
  worker(): SmartWorker;
  pixels(width: number, height: number): Uint8ClampedArray<ArrayBuffer>;
  schedule(callback: () => void, delay: number): Timer;
  clearTimer(timer: Timer): void;
  pending(value: boolean): void;
  finish(message: string): void;
  progress(message: string): void;
  say(message: string): void;
};
