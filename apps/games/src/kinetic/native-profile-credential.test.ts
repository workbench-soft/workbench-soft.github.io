import { afterEach, describe, expect, it, vi } from 'vitest';
import { nativeCredential, secureStorageAvailable } from './native-profile-credential.ts';

const value = 'a'.repeat(32) + '.' + 'b'.repeat(64);
const saved = new Map<string, string>();
vi.mock('@aparajita/capacitor-secure-storage', () => ({
  SecureStorage: {
    getItem: async (key: string) => saved.get(key) ?? null,
    setItem: async (key: string, next: string) => void saved.set(key, next),
    removeItem: async (key: string) => void saved.delete(key),
  },
}));

describe('Native profile credential store', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    saved.clear();
  });

  it('refuses to read or write without the native SecureStorage plugin', async () => {
    vi.stubGlobal('Capacitor', { isNativePlatform: () => true });
    expect(secureStorageAvailable()).toBe(false);
    await expect(nativeCredential.read()).rejects.toThrow(/unavailable/);
    await expect(nativeCredential.write(value)).rejects.toThrow(/unavailable/);
  });

  it('keeps only valid credentials in secure storage', async () => {
    vi.stubGlobal('Capacitor', {
      isNativePlatform: () => true,
      isPluginAvailable: (name: string) => name === 'SecureStorage',
    });
    expect(await nativeCredential.read()).toBeNull();
    await nativeCredential.write(value);
    expect(await nativeCredential.read()).toBe(value);
    await expect(nativeCredential.write('forged')).rejects.toThrow(/invalid/i);
    saved.set('kinetic_profile_v1', 'tampered');
    expect(await nativeCredential.read()).toBeNull();
    await nativeCredential.clear();
    expect(saved.size).toBe(0);
  });
});
