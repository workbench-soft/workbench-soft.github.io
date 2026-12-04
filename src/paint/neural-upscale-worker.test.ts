import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { startNeuralUpscaleWorker } from './engine/neural-upscale-worker';

function fixture() {
  const request = {
    model: {},
    bytes: new ArrayBuffer(4),
    runtime: { wasm: new ArrayBuffer(8) },
    pixels: new Uint8ClampedArray(4),
    w: 1,
    h: 1,
    scale: 2,
  };
  const worker = {
    onmessage: null as ((event: MessageEvent) => void) | null,
    onerror: null as (() => void) | null,
    onmessageerror: null as (() => void) | null,
    postMessage: vi.fn(),
  };
  const events = { current: vi.fn(() => true), result: vi.fn(), progress: vi.fn(), error: vi.fn() };
  startNeuralUpscaleWorker(worker, request, events);
  const send = (data: unknown) => worker.onmessage?.(new MessageEvent('message', { data }));
  return { request, worker, events, send };
}

describe('Paint neural upscale worker', () => {
  it('transfers model, runtime and pixel buffers without cloning', () => {
    const { request, worker } = fixture();
    expect(worker.postMessage).toHaveBeenCalledWith(request, [
      request.pixels.buffer,
      request.bytes,
      request.runtime.wasm,
    ]);
  });

  it('dispatches progress, results and worker errors', () => {
    const { events, send, worker } = fixture();
    const result = { width: 2, height: 2, pixels: new Uint8ClampedArray(16) };
    send({ message: 'Running', value: 50 });
    send({ result });
    send({ error: 'Model failed' });
    worker.onmessageerror?.();
    expect(events.progress).toHaveBeenCalledWith('Running', 50);
    expect(events.result).toHaveBeenCalledWith(result);
    expect(events.error).toHaveBeenCalledWith('Model failed');
    expect(events.error).toHaveBeenCalledWith(
      'The neural runtime could not start. Try another browser or smaller image.',
    );
  });

  it('ignores late messages and failures after the active job changes', () => {
    const { events, send, worker } = fixture();
    events.current.mockReturnValue(false);
    send({ message: 'Stale', value: 100 });
    send({ error: 'Stale' });
    send({ result: {} });
    worker.onerror?.();
    expect(events.progress).not.toHaveBeenCalled();
    expect(events.result).not.toHaveBeenCalled();
    expect(events.error).not.toHaveBeenCalled();
  });

  it('keeps the standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/neural-upscale-worker.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(
      new URL('../../public/paint/modules/neural-upscale-worker.js', import.meta.url),
      'utf8',
    );
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
