import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { runRepairWorker } from './engine/repair-worker';

function fixture() {
  const request = {
    w: 1,
    h: 1,
    pixels: new Uint8ClampedArray(4),
    coverage: new Uint8ClampedArray(4),
    texture: false,
    blend: 'auto',
  };
  const worker = {
    terminate: vi.fn(),
    postMessage: vi.fn(),
    onmessage: null as ((event: MessageEvent<unknown>) => void) | null,
    onerror: null as (() => void) | null,
    onmessageerror: null as (() => void) | null,
  };
  const controller = new AbortController();
  const createWorker = vi.fn(() => worker);
  return { request, worker, controller, createWorker };
}

describe('Paint repair worker lifecycle', () => {
  it('transfers pixel buffers and releases the worker on success', async () => {
    const { request, worker, controller, createWorker } = fixture();
    const task = runRepairWorker(request, controller.signal, createWorker);
    expect(worker.postMessage).toHaveBeenCalledWith(request, [request.pixels.buffer, request.coverage.buffer]);
    const result = new Uint8ClampedArray([1, 2, 3, 255]);
    worker.onmessage?.(new MessageEvent('message', { data: { result } }));
    await expect(task).resolves.toBe(result);
    controller.abort();
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it('terminates pending work on cancellation', async () => {
    const { request, worker, controller, createWorker } = fixture();
    const task = runRepairWorker(request, controller.signal, createWorker);
    controller.abort();
    await expect(task).rejects.toThrow('Repair cancelled');
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it('does not create a worker for an already aborted request', async () => {
    const { request, controller, createWorker } = fixture();
    controller.abort();
    await expect(runRepairWorker(request, controller.signal, createWorker)).rejects.toThrow('Repair cancelled');
    expect(createWorker).not.toHaveBeenCalled();
  });

  it('reports worker errors and cleans up resources', async () => {
    const { request, worker, controller, createWorker } = fixture();
    const task = runRepairWorker(request, controller.signal, createWorker);
    worker.onmessageerror?.();
    await expect(task).rejects.toThrow('Local repair worker failed');
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it.each([
    null,
    {},
    { result: new Uint8Array(4) },
    { result: new Uint8ClampedArray(3) },
    { result: new Uint8ClampedArray(new SharedArrayBuffer(4)) },
    { result: new Uint8ClampedArray(4), error: 'ambiguous' },
    { error: 123 },
  ])('rejects invalid replies and ignores queued callbacks: %j', async (data) => {
    const { request, worker, controller, createWorker } = fixture();
    const task = runRepairWorker(request, controller.signal, createWorker);
    const message = worker.onmessage;
    const error = worker.onmessageerror;
    message?.(new MessageEvent('message', { data }));
    await expect(task).rejects.toThrow('Local repair worker returned invalid pixels');
    error?.();
    controller.abort();
    expect(worker.onmessage).toBeNull();
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it('preserves an explicit worker error', async () => {
    const { request, worker, controller, createWorker } = fixture();
    const task = runRepairWorker(request, controller.signal, createWorker);
    worker.onmessage?.(new MessageEvent('message', { data: { error: 'Unsupported mask.' } }));
    await expect(task).rejects.toThrow('Unsupported mask.');
  });

  it('keeps the standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/repair-worker.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/repair-worker.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
