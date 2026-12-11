import { afterEach, describe, expect, it, vi } from 'vitest';
import { guestProfileClient } from './guest-profile-client.ts';
import { nativeProfilePost } from './native-profile-transport.ts';

vi.mock('./native-profile-transport.ts', () => ({
  nativeProfilePost: vi.fn<(path: string, body?: object) => Promise<Response>>(),
}));

const id = 'a'.repeat(32);
const code = id + '.' + 'b'.repeat(64);
const credits = { schemaVersion: 1, catalogVersion: 1, completed: [3] };
describe('Guest profile client', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sends native profile requests through the bearer transport, never the browser cookie path', async () => {
    vi.stubGlobal('Capacitor', { isNativePlatform: () => true });
    vi.mocked(nativeProfilePost).mockResolvedValue(Response.json({ profileId: id, credits }));
    const request = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ profileId: null }));
    const api = guestProfileClient(request);
    expect(await api.read()).toMatchObject({ kind: 'active', profile: { profileId: id } });
    await api.signOut(id);
    expect(vi.mocked(nativeProfilePost).mock.calls).toEqual([
      ['/games/profile/kinetic/read', undefined],
      ['/games/profile/kinetic/sign-out', { expectedProfileId: id }],
    ]);
    expect(request).not.toHaveBeenCalled();
    vi.stubGlobal('Capacitor', { isNativePlatform: () => false });
    expect(await api.read()).toEqual({ kind: 'signed-out' });
    expect(request).toHaveBeenCalledOnce();
  });

  it('distinguishes disabled, signed-out, expired and active profiles', async () => {
    const request = vi.fn<typeof fetch>();
    const api = guestProfileClient(request);
    request.mockResolvedValueOnce(Response.json({ disabled: true }));
    expect(await api.read()).toEqual({ kind: 'disabled' });
    request.mockResolvedValueOnce(new Response(null, { status: 404 }));
    expect(await api.read()).toEqual({ kind: 'disabled' });
    request.mockResolvedValueOnce(Response.json({ profileId: null }));
    expect(await api.read()).toEqual({ kind: 'signed-out' });
    request.mockResolvedValueOnce(new Response(null, { status: 403 }));
    expect(await api.read()).toEqual({ kind: 'expired' });
    request.mockResolvedValueOnce(Response.json({ profileId: id, credits }));
    expect(await api.read()).toEqual({ kind: 'active', profile: { profileId: id, credits } });
    request.mockResolvedValueOnce(Response.json({ profileId: id, credits: { ...credits, completed: [-1] } }));
    await expect(api.read()).rejects.toThrow('Invalid room campaign ledger');
  });

  it('requires a deletion acknowledgement and sends exact profile confirmation', async () => {
    const request = vi.fn<typeof fetch>();
    const api = guestProfileClient(request);
    request.mockResolvedValueOnce(Response.json({ profileId: id, credits, deletionEnabled: true }));
    expect(await api.read()).toMatchObject({ kind: 'active', profile: { deletionEnabled: true } });
    await expect(api.erase('invalid')).rejects.toThrow('Invalid profile identity');
    request.mockResolvedValueOnce(Response.json({ status: 'deletion-requested' }, { status: 202 }));
    await api.erase(id);
    expect(request.mock.calls.at(-1)?.[0]).toBe('/games/profile/kinetic/delete');
    expect(request.mock.calls.at(-1)?.[1]?.body).toBe(JSON.stringify({ expectedProfileId: id, confirm: true }));
    request.mockResolvedValueOnce(Response.json({ status: 'deleted' }, { status: 200 }));
    await expect(api.erase(id)).rejects.toThrow('Invalid profile deletion acknowledgement');
  });

  it('explains exhausted workshop or profile link capacity', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(null, { status: 429 }));
    await expect(guestProfileClient(request).link('b'.repeat(24), id)).rejects.toThrow(
      'Workshop or profile link limit reached. Existing links remain available.',
    );
  });

  it('sends transfer secrets only in same-origin POST bodies and rejects mismatched identities', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ profileId: id }));
    const api = guestProfileClient(request);
    await api.redeem(' ' + code + ' ');
    expect(request).toHaveBeenCalledExactlyOnceWith(
      '/games/profile/kinetic/redeem',
      expect.objectContaining({
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify({ code }),
      }),
    );
    await expect(api.redeem('invalid')).rejects.toThrow('complete transfer code');
    request.mockResolvedValueOnce(Response.json({ profileId: 'c'.repeat(32), status: 'linked', pending: true }));
    await expect(api.link('b'.repeat(24), id)).rejects.toThrow('Invalid workshop link response');
    expect(request.mock.calls.at(-1)?.[1]?.body).toBe(JSON.stringify({ expectedProfileId: id }));
    request.mockResolvedValueOnce(
      Response.json({ code: 'c'.repeat(32) + '.' + 'b'.repeat(64), expiresAt: Date.now() + 10000 }),
    );
    await expect(api.transfer(id)).rejects.toThrow('Invalid transfer response');
    await api.revokeOthers(id);
    expect(request.mock.calls.at(-1)?.[1]?.body).toBe(JSON.stringify({ expectedProfileId: id }));
  });
});
