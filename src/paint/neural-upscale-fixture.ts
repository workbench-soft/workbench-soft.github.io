import { vi } from 'vitest';
import { runNeuralUpscale } from './engine/neural-upscale';
import { jobsFixture, rasterFixture } from './upscale-workflow-fixture';

export function neuralUpscaleFixture() {
  const { jobs, events } = jobsFixture();
  const raster = rasterFixture();
  const request = { image: raster.image, scale: 2, model: { repo: 'fixture' }, label: 'Model' };
  const worker = {
    onmessage: null as ((event: MessageEvent) => void) | null,
    onerror: null as (() => void) | null,
    onmessageerror: null as (() => void) | null,
    postMessage: vi.fn(),
    terminate: vi.fn(),
  };
  const bytes = new ArrayBuffer(4);
  const runtime = { wasm: new ArrayBuffer(8) };
  const ports = {
    refresh: vi.fn(async () => {}),
    model: vi.fn(async (_signal: AbortSignal, _progress: (bytes: number, total: number) => void) => bytes),
    runtime: vi.fn(async (_signal: AbortSignal, _progress: (bytes: number, total: number) => void) => runtime),
    downloadFeedback: vi.fn((label: string, bytes: number, total: number) => ({
      downloadStatus: label,
      downloadProgress: (bytes / total) * 100,
    })),
    makeCanvas: raster.makeCanvas,
    imageData: vi.fn(
      (data: Uint8ClampedArray<ArrayBuffer>, width: number, height: number) => ({ data, width, height }) as ImageData,
    ),
    worker: vi.fn(() => worker),
  };
  const run = () => runNeuralUpscale(request, jobs, ports);
  const send = (data: unknown) => worker.onmessage?.(new MessageEvent('message', { data }));
  return { jobs, events, raster, request, bytes, runtime, worker, ports, run, send };
}
