import { describe, expect, it } from 'vitest';
import { neuralWorkerFixture as fixture } from './neural-upscale-worker-fixture';

describe('Paint neural upscale reply validation', () => {
  it.each([
    null,
    undefined,
    [],
    1,
    '',
    {},
    { unknown: true },
    { error: '' },
    { error: ' '.repeat(4) },
    { error: 'x'.repeat(2049) },
    { message: 7 },
    { value: 0.5 },
    { message: 'Running', value: NaN },
    { message: 'Running', value: Infinity },
    { message: 'Running', value: -0.1 },
    { message: 'Running', value: 1.1 },
    { message: 'Running', value: '0.5' },
    { message: 'Running', extra: true },
    { error: 'Failed', message: 'Running' },
    { result: null },
    { result: {}, error: 'Failed' },
  ])('fails closed on malformed reply %j without throwing from the callback', (reply) => {
    const f = fixture();
    expect(() => f.send(reply)).not.toThrow();
    expect(f.events.error).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('invalid response'));
    expect(f.events.progress).not.toHaveBeenCalled();
    expect(f.events.result).not.toHaveBeenCalled();
    expect(f.worker.onmessage).toBeNull();
  });

  it.each([
    { width: 8192, height: 8192 },
    { width: 1, height: 4 },
    { width: -2 },
    { width: 2.5 },
    { height: Infinity },
    { width: NaN },
    { width: '2' },
    { pixels: new Uint8ClampedArray(15) },
    { pixels: new Uint8ClampedArray(17) },
    { pixels: new Uint8Array(16) },
    { pixels: Array(16).fill(0) },
    { pixels: new Uint8ClampedArray(new ArrayBuffer(32), 8, 16) },
    { pixels: new Uint8ClampedArray(new SharedArrayBuffer(16)) },
  ])('rejects incompatible output %j before publishing any result', (patch) => {
    const f = fixture();
    f.send({ result: { ...f.result, ...patch } });
    expect(f.events.result).not.toHaveBeenCalled();
    expect(f.events.error).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('invalid response'));
  });

  it('rejects a detached result buffer', () => {
    const f = fixture();
    structuredClone(f.result.pixels.buffer, { transfer: [f.result.pixels.buffer] });
    f.send({ result: f.result });
    expect(f.events.result).not.toHaveBeenCalled();
    expect(f.events.error).toHaveBeenCalledTimes(1);
  });
});
