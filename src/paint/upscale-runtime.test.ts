import { describe, expect, it } from 'vitest';
import { upscaleRuntimeFixture } from './upscale-runtime-fixture';
import { deferred } from './upscale-workflow-fixture';

describe('Paint neural runtime ownership', () => {
  it('disposes every tensor, awaits session release and revokes URLs before returning pixels', async () => {
    const f = upscaleRuntimeFixture();
    const released = deferred<void>();
    f.session.release.mockImplementationOnce(async () => {
      f.events.push('release:pending');
      await released.promise;
      f.events.push('release:finished');
    });
    let completed = false;
    const pending = f.run().then((result) => {
      completed = true;
      return result;
    });
    await expect.poll(() => f.session.release.mock.calls.length).toBe(1);
    expect(completed).toBe(false);
    expect(f.ports.revokeUrl).not.toHaveBeenCalled();
    for (const tensor of f.tensors) expect(tensor.dispose).toHaveBeenCalledTimes(1);
    released.resolve();
    const result = await pending;
    expect(result).toMatchObject({ width: 10, height: 6 });
    expect(result.pixels).toHaveLength(240);
    expect(f.events.slice(-4)).toEqual(['release:finished', 'url:revoke', 'url:revoke', 'url:revoke']);
    expect(f.runtime.env.wasm.numThreads).toBe(1);
  });

  it('finishes all failed GPU cleanup before trying smaller tiles and CPU', async () => {
    const f = upscaleRuntimeFixture();
    f.ports.gpu = true;
    f.session.run.mockRejectedValueOnce(new Error('GPU unavailable')).mockRejectedValueOnce(new Error('GPU lost'));
    await f.run();
    expect(f.runtime.InferenceSession.create).toHaveBeenCalledTimes(3);
    expect(f.events.filter((event) => event.startsWith('session:'))).toEqual([
      'session:create',
      'session:release',
      'session:create',
      'session:release',
      'session:create',
      'session:release',
    ]);
    for (const tensor of f.tensors) expect(tensor.dispose).toHaveBeenCalledTimes(1);
    expect(f.ports.revokeUrl).toHaveBeenCalledTimes(3);
  });

  it('cleans up invalid predictions and preserves the inference error if release also fails', async () => {
    const f = upscaleRuntimeFixture();
    const error = new Error('Inference failed');
    f.session.run.mockRejectedValueOnce(error);
    f.session.release.mockRejectedValueOnce(new Error('Release failed'));
    await expect(f.run()).rejects.toBe(error);
    expect(f.session.release).toHaveBeenCalledOnce();
    expect(f.ports.revokeUrl).toHaveBeenCalledTimes(3);
    expect(f.tensors[0].dispose).toHaveBeenCalledOnce();
  });
});
