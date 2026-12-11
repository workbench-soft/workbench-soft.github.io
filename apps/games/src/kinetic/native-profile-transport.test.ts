import type { HttpOptions, HttpResponse } from '@capacitor/core';
import { describe, expect, it, vi } from 'vitest';
import type { CredentialStore } from './native-profile-credential.ts';
import { nativeProfilePost } from './native-profile-transport.ts';

const value = 'a'.repeat(32) + '.' + 'b'.repeat(64);
const reply = (status: number, data: unknown, headers: Record<string, string> = {}): HttpResponse => ({
  status,
  data,
  headers,
  url: '',
});
function memoryStore(initial: string | null = null) {
  let saved = initial;
  const store: CredentialStore = {
    read: async () => saved,
    write: async (next) => void (saved = next),
    clear: async () => void (saved = null),
  };
  return { store, saved: () => saved };
}

describe('Native profile transport', () => {
  it('sends bearer mode without a credential, then stores the issued one', async () => {
    const memory = memoryStore();
    const http = { request: vi.fn<(options: HttpOptions) => Promise<HttpResponse>>() };
    http.request.mockResolvedValue(reply(200, '{"ok":true}', { 'Kinetic-Profile-Credential': value }));
    const response = await nativeProfilePost('/games/profile/kinetic/create', undefined, http, memory.store);
    expect(await response.json()).toEqual({ ok: true });
    expect(memory.saved()).toBe(value);
    const sent = http.request.mock.lastCall![0];
    expect(sent.url).toMatch(/^https:\/\/.+\/games\/profile\/kinetic\/create$/);
    expect(sent.headers).toEqual({ 'X-Kinetic-Credential': 'bearer' });
  });

  it('sends the stored credential and body, and clears it when the server does', async () => {
    const memory = memoryStore(value);
    const http = {
      request: vi.fn<(options: HttpOptions) => Promise<HttpResponse>>(async () =>
        reply(204, '', { 'kinetic-profile-credential': '' }),
      ),
    };
    const response = await nativeProfilePost('/games/profile/kinetic/sign-out', { x: 1 }, http, memory.store);
    expect(response.status).toBe(204);
    expect(memory.saved()).toBeNull();
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { x: 1 },
        headers: {
          'X-Kinetic-Credential': 'bearer',
          Authorization: 'Bearer ' + value,
          'Content-Type': 'application/json',
        },
      }),
    );
  });

  it('keeps room actions web-only and treats unavailable secure storage as disabled', async () => {
    const http = { request: vi.fn<(options: HttpOptions) => Promise<HttpResponse>>(async () => reply(200, '{}')) };
    const room = await nativeProfilePost('/games/ws/machine/' + 'c'.repeat(24) + '/profile-link', {}, http);
    const broken: CredentialStore = {
      read: () => Promise.reject(Error('Keystore unavailable')),
      write: async () => undefined,
      clear: async () => undefined,
    };
    const read = await nativeProfilePost('/games/profile/kinetic/read', undefined, http, broken);
    expect([room.status, read.status]).toEqual([404, 404]);
    expect(http.request).not.toHaveBeenCalled();
  });

  it('serializes object replies and leaves the credential alone without the header', async () => {
    const memory = memoryStore(value);
    const http = {
      request: vi.fn<(options: HttpOptions) => Promise<HttpResponse>>(async () => reply(200, { profileId: null })),
    };
    const response = await nativeProfilePost('/games/profile/kinetic/read', undefined, http, memory.store);
    expect(await response.json()).toEqual({ profileId: null });
    expect(memory.saved()).toBe(value);
  });
});
