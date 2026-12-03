import { describe, expect, it } from 'vitest';
import { DEFAULT_VOLUME, normalizeVolume, readVolume, saveVolume, VOLUME_KEY } from './sound-preferences.ts';

describe('Sound volume preferences', () => {
  it('preserves mute and normalizes invalid or out-of-range values', () => {
    expect(normalizeVolume(-5)).toBe(0);
    expect(normalizeVolume(105)).toBe(100);
    expect(normalizeVolume(NaN)).toBe(DEFAULT_VOLUME);
    expect(normalizeVolume(32.4)).toBe(32);
    expect(readVolume({ getItem: () => '0' })).toBe(0);
    expect(readVolume({ getItem: () => '' })).toBe(DEFAULT_VOLUME);
    expect(readVolume({ getItem: () => 'invalid' })).toBe(DEFAULT_VOLUME);
  });

  it('persists volume and tolerates unavailable storage', () => {
    const entries = new Map<string, string>();
    saveVolume({ setItem: (key, value) => void entries.set(key, value) }, 35);
    expect(entries.get(VOLUME_KEY)).toBe('35');
    expect(readVolume({ getItem: (key) => entries.get(key) ?? null })).toBe(35);
    const denied = () => {
      throw new Error('Unavailable');
    };
    expect(readVolume({ getItem: denied })).toBe(DEFAULT_VOLUME);
    expect(() => saveVolume({ setItem: denied }, 10)).not.toThrow();
    expect(readVolume(undefined)).toBe(DEFAULT_VOLUME);
  });
});
