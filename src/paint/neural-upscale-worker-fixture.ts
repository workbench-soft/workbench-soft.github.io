import { vi } from 'vitest';
import { startNeuralUpscaleWorker } from './engine/neural-upscale-worker';

export function neuralWorkerFixture(autostart = true) {
  const request = {
    model: {},
    bytes: new ArrayBuffer(4),
    runtime: { wasm: new ArrayBuffer(8) } as Record<string, ArrayBuffer>,
    pixels: new Uint8ClampedArray(4),
    w: 1,
    h: 1,
    scale: 2,
  };
  const worker = {
    onmessage: null as ((event: MessageEvent<unknown>) => void) | null,
    onerror: null as (() => void) | null,
    onmessageerror: null as (() => void) | null,
    postMessage: vi.fn(),
  };
  const events = { current: vi.fn(() => true), result: vi.fn(), progress: vi.fn(), error: vi.fn() };
  const start = () => startNeuralUpscaleWorker(worker, request, events);
  const send = (data: unknown) => worker.onmessage?.(new MessageEvent('message', { data }));
  const result = { width: 2, height: 2, pixels: new Uint8ClampedArray(16) };
  if (autostart) start();
  return { request, worker, events, start, send, result };
}
