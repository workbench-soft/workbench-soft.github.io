import { describe, expect, it, vi } from 'vitest';
import { createSeedAvailability } from './engine/seedvr2-availability';
import { deferred } from './upscale-workflow-fixture';

function fixture(hostname = '127.0.0.1') {
  const ports = {
    hostname,
    headers: { 'X-Paint-Model-Cache': '1' },
    fetch: vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => Response.json({ available: true })),
    open: vi.fn(() => true),
    busy: vi.fn(() => false),
    model: vi.fn(() => 'seedvr2'),
    update: vi.fn(),
    fallback: vi.fn(),
  };
  return { ports, availability: createSeedAvailability(ports) };
}

describe('Paint SeedVR2 availability', () => {
  it('probes only the private launcher with cache bypass and an owned abort signal', async () => {
    const remote = fixture('workbench-soft.com');
    await remote.availability.refresh();
    expect(remote.ports.fetch).not.toHaveBeenCalled();
    const f = fixture();
    await f.availability.refresh();
    expect(f.ports.fetch).toHaveBeenCalledWith('/paint/seedvr2/status', {
      headers: f.ports.headers,
      cache: 'no-store',
      signal: expect.any(AbortSignal),
    });
    expect(f.ports.update).toHaveBeenCalledWith({ seedVisible: true, seedAvailable: true, seedReason: '' });
    expect(f.ports.fallback).not.toHaveBeenCalled();
  });

  it('aborts an old probe and ignores its late response after a newer probe succeeds', async () => {
    const f = fixture();
    const first = deferred<Response>();
    f.ports.fetch.mockReturnValueOnce(first.promise);
    const old = f.availability.refresh();
    await f.availability.refresh();
    first.resolve(Response.json({ available: false, reason: 'Old result' }));
    await old;
    expect(f.ports.fetch.mock.calls[0][1]?.signal?.aborted).toBe(true);
    expect(f.ports.update.mock.calls).toEqual([[{ seedVisible: true, seedAvailable: true, seedReason: '' }]]);
    expect(f.ports.fallback).not.toHaveBeenCalled();
  });

  it.each(['cancelled', 'closed'])('does not publish after the dialog is %s', async (state) => {
    const f = fixture();
    const first = deferred<Response>();
    f.ports.fetch.mockReturnValueOnce(first.promise);
    const pending = f.availability.refresh();
    if (state === 'cancelled') f.availability.cancel();
    else f.ports.open.mockReturnValue(false);
    first.resolve(Response.json({ available: false }));
    await pending;
    expect(f.ports.update).not.toHaveBeenCalled();
    expect(f.ports.fallback).not.toHaveBeenCalled();
  });

  it.each(['idle', 'busy', 'another-model'])('falls back only from idle unavailable SeedVR2: %s', async (state) => {
    const f = fixture();
    f.ports.fetch.mockResolvedValueOnce(Response.json({ available: false, reason: 'Install model' }));
    f.ports.busy.mockReturnValue(state === 'busy');
    if (state === 'another-model') f.ports.model.mockReturnValue('photo');
    await f.availability.refresh();
    expect(f.ports.update).toHaveBeenCalledWith({
      seedVisible: true,
      seedAvailable: false,
      seedReason: 'Install model',
    });
    expect(f.ports.fallback).toHaveBeenCalledTimes(state === 'idle' ? 1 : 0);
  });

  it('keeps the actionable fallback reason when probing fails', async () => {
    const f = fixture();
    f.ports.fetch.mockRejectedValueOnce(new Error('Offline'));
    await f.availability.refresh();
    expect(f.ports.update).toHaveBeenCalledWith({
      seedVisible: true,
      seedAvailable: false,
      seedReason: 'Start ComfyUI with SeedVR2 installed, then reopen AI upscale.',
    });
  });
});
