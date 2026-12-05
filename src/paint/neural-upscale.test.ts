import { describe, expect, it } from 'vitest';
import { neuralUpscaleFixture as fixture } from './neural-upscale-fixture';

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
});
