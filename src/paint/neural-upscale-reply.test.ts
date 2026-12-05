import { describe, expect, it } from 'vitest';
import { neuralUpscaleFixture as fixture } from './neural-upscale-fixture';

describe('Paint neural upscale invalid output recovery', () => {
  it.each([
    null,
    { result: { width: 8192, height: 8192, pixels: new Uint8ClampedArray(4) } },
    { result: { width: 4, height: 2, pixels: new Uint8ClampedArray(1) } },
  ])('rejects %j without allocating a result surface or ImageData', async (reply) => {
    const f = fixture();
    await f.run();
    expect(f.raster.surfaces).toHaveLength(1);
    f.send(reply);
    expect(f.raster.surfaces).toHaveLength(1);
    expect(f.ports.imageData).not.toHaveBeenCalled();
    expect(f.worker.terminate).toHaveBeenCalledTimes(1);
    expect(f.jobs.busy()).toBe(false);
    expect(f.events.complete).not.toHaveBeenCalled();
    expect(f.events.feedback).toHaveBeenLastCalledWith({ status: expect.stringContaining('invalid response') });
  });

  it('can retry after malformed output and complete using the new source snapshot', async () => {
    const f = fixture();
    await f.run();
    const oldReply = f.worker.onmessage!;
    f.send(null);
    await f.run();
    oldReply(new MessageEvent('message', { data: { result: { width: 8192, height: 8192 } } }));
    expect(f.jobs.busy()).toBe(true);
    const [, original] = f.raster.surfaces;
    const pixels = new Uint8ClampedArray(32).fill(63);
    f.send({ result: { width: 4, height: 2, pixels } });
    const [, , result] = f.raster.surfaces;
    expect(f.events.complete).toHaveBeenCalledExactlyOnceWith(result.canvas, original.canvas);
    expect(f.worker.terminate).toHaveBeenCalledTimes(2);
    expect(f.jobs.busy()).toBe(false);
  });
});
