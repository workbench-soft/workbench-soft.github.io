import { describe, expect, it, vi } from 'vitest';
import { neuralUpscaleFixture as fixture } from './neural-upscale-fixture';
import { deferred } from './upscale-workflow-fixture';

describe('Paint neural upscale cancellation', () => {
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
});
