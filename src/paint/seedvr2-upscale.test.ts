import { describe, expect, it, vi } from 'vitest';
import { runSeedVR2Upscale } from './engine/seedvr2-upscale';
import { deferred, jobsFixture, rasterFixture } from './upscale-workflow-fixture';

function fixture() {
  const { jobs, events } = jobsFixture();
  const raster = rasterFixture();
  const request = {
    image: raster.image,
    hostname: '127.0.0.1',
    available: true,
    resolution: '2560',
    maximum: '4096',
    half: true,
  };
  const png = new Blob(['source'], { type: 'image/png' });
  const bitmap = { width: 4, height: 2, close: vi.fn() } as unknown as ImageBitmap;
  const encode = vi.fn(async (): Promise<Blob | null> => png);
  const fetch = vi.fn(async () => new Response(new Blob(['result'])));
  const decode = vi.fn(async () => bitmap);
  const ports = { makeCanvas: raster.makeCanvas, encode, fetch, decode, headers: { 'X-Paint-Model-Cache': '1' } };
  const run = () => runSeedVR2Upscale(request, jobs, ports);
  return { jobs, events, request, raster, png, bitmap, encode, fetch, decode, ports, run };
}

describe('Paint SeedVR2 orchestration', () => {
  it.each([{ hostname: 'workbench-soft.com' }, { available: false }])('gates private requests: %j', async (gate) => {
    const f = fixture();
    Object.assign(f.request, gate);
    await f.run();
    expect(f.encode).not.toHaveBeenCalled();
    expect(f.fetch).not.toHaveBeenCalled();
    expect(f.events.running).not.toHaveBeenCalled();
  });

  it('sends an opaque copy and restores alpha from the immutable original', async () => {
    const f = fixture();
    await f.run();
    const [original, input, result] = f.raster.surfaces;
    expect(input.context.putImageData.mock.calls[0][0].data).toEqual(
      new Uint8ClampedArray([100, 150, 200, 255, 100, 150, 200, 255]),
    );
    expect(f.raster.pixels).toEqual(new Uint8ClampedArray([100, 150, 200, 255, 0, 0, 0, 0]));
    expect(f.fetch).toHaveBeenCalledWith('/paint/seedvr2/upscale?resolution=2560&max=4096&half=1', {
      method: 'POST',
      headers: { 'X-Paint-Model-Cache': '1', 'Content-Type': 'image/png' },
      body: f.png,
      signal: expect.any(AbortSignal),
    });
    expect(result.context.drawImage.mock.calls).toEqual([
      [f.bitmap, 0, 0],
      [original.canvas, 0, 0, 4, 2],
    ]);
    expect(result.context.imageSmoothingQuality).toBe('high');
    expect(result.context.globalCompositeOperation).toBe('source-over');
    expect(f.events.complete).toHaveBeenCalledWith(result.canvas, original.canvas);
    expect(f.events.feedback).toHaveBeenLastCalledWith({ status: 'SeedVR2 ready: 4 × 2 px.' });
    expect(f.bitmap.close).toHaveBeenCalledTimes(1);
    expect(f.jobs.busy()).toBe(false);
  });

  it('does not send a cancelled encoding or disturb a replacement job', async () => {
    const f = fixture();
    const encoded = deferred<Blob | null>();
    f.encode.mockReturnValueOnce(encoded.promise);
    const pending = f.run();
    f.jobs.stop();
    const next = f.jobs.begin('Next')!;
    encoded.resolve(null);
    await pending;
    expect(f.fetch).not.toHaveBeenCalled();
    expect(next.current()).toBe(true);
    expect(f.events.feedback).toHaveBeenLastCalledWith({ status: 'Next' });
  });

  it('stops after a cancelled HTTP response without reading or decoding its body', async () => {
    const f = fixture();
    const received = deferred<Response>();
    f.fetch.mockReturnValueOnce(received.promise);
    const pending = f.run();
    await vi.waitFor(() => expect(f.fetch).toHaveBeenCalledTimes(1));
    const response = new Response('stale');
    const blob = vi.spyOn(response, 'blob');
    f.jobs.stop();
    received.resolve(response);
    await pending;
    expect(blob).not.toHaveBeenCalled();
    expect(f.decode).not.toHaveBeenCalled();
  });

  it('stops before decoding when cancellation happens while reading the response body', async () => {
    const f = fixture();
    const body = deferred<Blob>();
    const response = new Response('stale');
    const blob = vi.spyOn(response, 'blob').mockReturnValueOnce(body.promise);
    f.fetch.mockResolvedValueOnce(response);
    const pending = f.run();
    await vi.waitFor(() => expect(blob).toHaveBeenCalledTimes(1));
    f.jobs.stop();
    body.resolve(new Blob(['stale']));
    await pending;
    expect(f.decode).not.toHaveBeenCalled();
  });

  it('closes a bitmap decoded after cancellation without publishing it', async () => {
    const f = fixture();
    const decoded = deferred<ImageBitmap>();
    f.decode.mockReturnValueOnce(decoded.promise);
    const pending = f.run();
    await vi.waitFor(() => expect(f.decode).toHaveBeenCalledTimes(1));
    f.jobs.stop();
    const next = f.jobs.begin('Next')!;
    decoded.resolve(f.bitmap);
    await pending;
    expect(f.bitmap.close).toHaveBeenCalledTimes(1);
    expect(f.events.complete).not.toHaveBeenCalled();
    expect(next.current()).toBe(true);
  });

  it.each(['encoding', 'http', 'decode', 'dimensions'])('cleans up %s failure', async (phase) => {
    const f = fixture();
    if (phase === 'encoding') f.encode.mockResolvedValueOnce(null);
    if (phase === 'http') f.fetch.mockResolvedValueOnce(Response.json({ error: 'Server failed' }, { status: 503 }));
    if (phase === 'decode') f.decode.mockRejectedValueOnce(new Error('Decode failed'));
    if (phase === 'dimensions') Object.assign(f.bitmap, { width: 4097 });
    await f.run();
    expect(f.jobs.busy()).toBe(false);
    expect(f.events.running.mock.calls).toEqual([[true], [false]]);
    expect(f.events.complete).not.toHaveBeenCalled();
    expect(f.events.clear).toHaveBeenCalledTimes(2);
    if (phase === 'dimensions') expect(f.bitmap.close).toHaveBeenCalledTimes(1);
  });
});
