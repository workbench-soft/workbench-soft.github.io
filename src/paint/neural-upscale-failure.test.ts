import { describe, expect, it } from 'vitest';
import { neuralUpscaleFixture as fixture } from './neural-upscale-fixture';

describe('Paint neural upscale allocation and failures', () => {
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
    f.send({ result: { width: 4, height: 2, pixels: new Uint8ClampedArray(32) } });
    expect(f.worker.terminate).toHaveBeenCalledTimes(1);
    expect(f.events.complete).not.toHaveBeenCalled();
    expect(f.events.feedback).toHaveBeenLastCalledWith({ status: 'Invalid pixels' });
  });
});
