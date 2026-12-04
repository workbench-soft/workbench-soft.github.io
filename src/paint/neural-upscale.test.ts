import { describe, expect, it, vi } from 'vitest';
import { runNeuralUpscale } from './engine/neural-upscale';
import { deferred, jobsFixture, rasterFixture } from './upscale-workflow-fixture';

function fixture() {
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

describe('Paint local neural upscale orchestration', () => {
  it('loads dependencies, transfers original buffers and publishes one result with its source snapshot', async () => {
    const f = fixture();
    await f.run();
    const [before] = f.raster.surfaces;
    const [request, transfer] = f.worker.postMessage.mock.calls[0];
    expect(request).toMatchObject({ model: f.request.model, bytes: f.bytes, runtime: f.runtime, w: 2, h: 1, scale: 2 });
    expect(transfer).toEqual([request.pixels.buffer, f.bytes, f.runtime.wasm]);
    expect(before.canvas.getContext).toHaveBeenCalledWith('2d', { willReadFrequently: true });
    const modelReport = f.ports.model.mock.calls[0][1];
    modelReport(5, 10);
    expect(f.events.feedback).toHaveBeenLastCalledWith({ status: 'Model', progress: 50 });
    const pixels = new Uint8ClampedArray(32);
    f.send({ result: { width: 4, height: 2, pixels } });
    const [, result] = f.raster.surfaces;
    expect(f.ports.imageData).toHaveBeenCalledWith(pixels, 4, 2);
    expect(f.events.complete).toHaveBeenCalledWith(result.canvas, before.canvas);
    expect(f.worker.terminate).toHaveBeenCalledTimes(1);
    expect(f.jobs.busy()).toBe(false);
    expect(f.ports.model.mock.calls[0][0].aborted).toBe(true);
    f.events.feedback.mockClear();
    f.send({ message: 'Late', value: 100 });
    f.send({ result: { width: 4, height: 2, pixels } });
    f.worker.onerror?.();
    modelReport(10, 10);
    expect(f.events.feedback).not.toHaveBeenCalled();
    expect(f.events.complete).toHaveBeenCalledTimes(1);
  });

  it.each(['refresh', 'model', 'runtime'] as const)('stops after cancellation during %s', async (phase) => {
    const f = fixture();
    const cancel = () => {
      f.jobs.stop();
      f.jobs.begin('Replacement');
    };
    if (phase === 'refresh') f.ports.refresh.mockImplementationOnce(async () => cancel());
    if (phase === 'model')
      f.ports.model.mockImplementationOnce(async () => {
        cancel();
        return f.bytes;
      });
    if (phase === 'runtime')
      f.ports.runtime.mockImplementationOnce(async () => {
        cancel();
        return f.runtime;
      });
    await f.run();
    expect(f.jobs.busy()).toBe(true);
    expect(f.ports.worker).not.toHaveBeenCalled();
    expect(f.raster.makeCanvas).not.toHaveBeenCalled();
    expect(f.events.feedback).toHaveBeenLastCalledWith({ status: 'Replacement' });
    if (phase === 'refresh') expect(f.ports.model).not.toHaveBeenCalled();
    if (phase !== 'runtime') expect(f.ports.runtime).not.toHaveBeenCalled();
  });

  it.each(['refresh', 'model', 'runtime', 'worker', 'send'] as const)('cleans up %s failure', async (phase) => {
    const f = fixture();
    const error = new Error('Unavailable');
    if (phase === 'refresh') f.ports.refresh.mockRejectedValueOnce(error);
    if (phase === 'model') f.ports.model.mockRejectedValueOnce(error);
    if (phase === 'runtime') f.ports.runtime.mockRejectedValueOnce(error);
    if (phase === 'worker')
      f.ports.worker.mockImplementationOnce(() => {
        throw error;
      });
    if (phase === 'send')
      f.worker.postMessage.mockImplementationOnce(() => {
        throw error;
      });
    await f.run();
    expect(f.jobs.busy()).toBe(false);
    expect(f.events.feedback).toHaveBeenLastCalledWith({ status: 'Unavailable' });
    expect(f.events.clear).toHaveBeenCalledTimes(2);
    expect(f.worker.terminate).toHaveBeenCalledTimes(phase === 'send' ? 1 : 0);
  });

  it('does not publish a download error after a replacement starts', async () => {
    const f = fixture();
    const model = deferred<ArrayBuffer>();
    f.ports.model.mockReturnValueOnce(model.promise);
    const pending = f.run();
    await vi.waitFor(() => expect(f.ports.model).toHaveBeenCalledTimes(1));
    f.jobs.stop();
    const next = f.jobs.begin('Replacement')!;
    model.reject(new Error('Old failure'));
    await pending;
    expect(next.current()).toBe(true);
    expect(f.events.feedback).toHaveBeenLastCalledWith({ status: 'Replacement' });
  });

  it('terminates a worker created after the job was cancelled', async () => {
    const f = fixture();
    f.ports.worker.mockImplementationOnce(() => {
      f.jobs.stop();
      return f.worker;
    });
    await f.run();
    expect(f.worker.terminate).toHaveBeenCalledTimes(1);
    expect(f.worker.postMessage).not.toHaveBeenCalled();
  });

  it('checks output limits again before snapshot allocation after downloads', async () => {
    const f = fixture();
    f.ports.runtime.mockImplementationOnce(async () => {
      f.request.image.width = 9000;
      return f.runtime;
    });
    await f.run();
    expect(f.raster.makeCanvas).not.toHaveBeenCalled();
    expect(f.ports.worker).not.toHaveBeenCalled();
    expect(f.events.feedback).toHaveBeenLastCalledWith({ status: expect.stringContaining('8192') });
  });

  it('releases the worker and clears results on pixel reconstruction failure', async () => {
    const f = fixture();
    await f.run();
    f.ports.imageData.mockImplementationOnce(() => {
      throw new Error('Invalid pixels');
    });
    f.send({ result: { width: 4, height: 2, pixels: new Uint8ClampedArray(1) } });
    expect(f.worker.terminate).toHaveBeenCalledTimes(1);
    expect(f.events.complete).not.toHaveBeenCalled();
    expect(f.events.feedback).toHaveBeenLastCalledWith({ status: 'Invalid pixels' });
  });
});
