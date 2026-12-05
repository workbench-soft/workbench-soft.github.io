import { describe, expect, it } from 'vitest';
import { upscaleRuntimeFixture } from './upscale-runtime-fixture';

describe('Paint neural runtime request admission', () => {
  it.each([
    null,
    {},
    { scale: 3 },
    { w: 8192 },
    { model: { tile: 0, pad: 0 } },
    { model: { tile: 2, pad: -1 } },
    { pixels: new Uint8ClampedArray(1) },
    { bytes: new ArrayBuffer(0) },
    { runtime: {} },
  ])('rejects malformed request %j before loading or allocating a runtime', async (invalid) => {
    const f = upscaleRuntimeFixture();
    const request = invalid === null ? null : Object.keys(invalid).length ? { ...f.request, ...invalid } : {};
    await expect(f.run(request)).rejects.toThrow();
    expect(f.ports.createUrl).not.toHaveBeenCalled();
    expect(f.ports.load).not.toHaveBeenCalled();
    expect(f.session.run).not.toHaveBeenCalled();
  });

  it('releases partially created asset URLs when a later allocation fails', async () => {
    const f = upscaleRuntimeFixture();
    f.ports.createUrl
      .mockImplementationOnce(() => 'blob:first')
      .mockImplementationOnce(() => {
        throw new Error('URL allocation failed');
      });
    await expect(f.run()).rejects.toThrow('URL allocation failed');
    expect(f.ports.revokeUrl).toHaveBeenCalledExactlyOnceWith('blob:first');
    expect(f.ports.load).not.toHaveBeenCalled();
  });

  it('revokes every URL after runtime loading or session creation fails', async () => {
    for (const phase of ['load', 'session'] as const) {
      const f = upscaleRuntimeFixture();
      if (phase === 'load') f.ports.load.mockRejectedValueOnce(new Error('Unavailable'));
      else f.runtime.InferenceSession.create.mockRejectedValueOnce(new Error('Unavailable'));
      f.ports.revokeUrl.mockImplementationOnce(() => {
        throw new Error('Cleanup failed');
      });
      await expect(f.run()).rejects.toThrow('Unavailable');
      expect(f.ports.revokeUrl).toHaveBeenCalledTimes(3);
      expect(f.session.run).not.toHaveBeenCalled();
    }
  });
});
