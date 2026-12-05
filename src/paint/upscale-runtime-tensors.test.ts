import { describe, expect, it, vi } from 'vitest';
import { inferUpscaleTile } from './engine/upscale-runtime-tensors';
import { upscaleRuntimeFixture } from './upscale-runtime-fixture';

describe('Paint neural tensor ownership', () => {
  it('disposes unused and aliased outputs exactly once even if one disposal fails', async () => {
    const f = upscaleRuntimeFixture();
    const output = {
      data: new Float32Array(48),
      dims: [1, 3, 4, 4],
      dispose: vi.fn(() => {
        throw new Error();
      }),
    };
    const extra = { ...output, dispose: vi.fn() };
    f.session.run.mockImplementationOnce(async ({ input }) => ({ output, alias: output, extra, input }));
    const result = await inferUpscaleTile(f.runtime, f.session, new Float32Array(3), 1, 1);
    expect(output.dispose).not.toHaveBeenCalled();
    expect(f.tensors[0].dispose).toHaveBeenCalledOnce();
    result.dispose?.();
    result.dispose?.();
    expect(output.dispose).toHaveBeenCalledOnce();
    expect(extra.dispose).toHaveBeenCalledOnce();
    expect(f.tensors[0].dispose).toHaveBeenCalledOnce();
  });

  it('releases all unexpected outputs when the model returns no output tensor', async () => {
    const f = upscaleRuntimeFixture();
    const extra = { data: new Float32Array(48), dims: [1, 3, 4, 4], dispose: vi.fn() };
    f.session.run.mockResolvedValueOnce({ extra });
    await expect(inferUpscaleTile(f.runtime, f.session, new Float32Array(3), 1, 1)).rejects.toThrow('output tensor');
    expect(extra.dispose).toHaveBeenCalledOnce();
    expect(f.tensors[0].dispose).toHaveBeenCalledOnce();
  });

  it('disposes a numerically invalid result before rejecting the attempt', async () => {
    const f = upscaleRuntimeFixture();
    f.request.w = f.request.h = 1;
    f.request.pixels = new Uint8ClampedArray([0, 0, 0, 255]);
    const output = { data: new Float32Array(48).fill(NaN), dims: [1, 3, 4, 4], dispose: vi.fn() };
    f.session.run.mockResolvedValueOnce({ output });
    await expect(f.run()).rejects.toThrow('invalid pixel values');
    expect(output.dispose).toHaveBeenCalledOnce();
    expect(f.session.release).toHaveBeenCalledOnce();
    expect(f.ports.revokeUrl).toHaveBeenCalledTimes(3);
  });
});
