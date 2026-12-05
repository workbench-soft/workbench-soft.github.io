import { describe, expect, it } from 'vitest';
import { DEFAULT_SOUND, readSoundPreferences, saveSoundSetting, SOUND_KEYS } from './sound-settings.ts';

function storage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  };
}

const denied = () => {
  throw new Error('Storage unavailable');
};

describe('Local sound mixer settings', () => {
  it('defaults to mute with optional music silent and reads the original mute/master keys', () => {
    expect(readSoundPreferences(undefined)).toEqual(DEFAULT_SOUND);
    const saved = storage();
    saved.setItem('kinetic-sound', 'on');
    saved.setItem('kinetic-sound-volume', '35');
    expect(readSoundPreferences(saved)).toEqual({ enabled: true, master: 35, effects: 100, music: 0 });
  });

  it('saves channel choices independently and preserves zero across reloads', () => {
    const first = storage(),
      second = storage();
    saveSoundSetting(first, 'enabled', true);
    saveSoundSetting(first, 'master', 0);
    saveSoundSetting(first, 'effects', 45);
    saveSoundSetting(first, 'music', 20);
    expect(readSoundPreferences(first)).toEqual({ enabled: true, master: 0, effects: 45, music: 20 });
    expect(readSoundPreferences(second)).toEqual(DEFAULT_SOUND);
    saveSoundSetting(first, 'enabled', false);
    expect(readSoundPreferences(first)).toEqual({ enabled: false, master: 0, effects: 45, music: 20 });
  });

  it('clamps stored levels and keeps invalid optional music silent', () => {
    const saved = storage();
    saved.setItem(SOUND_KEYS.master, '120');
    saved.setItem(SOUND_KEYS.effects, '-20');
    saved.setItem(SOUND_KEYS.music, 'bad');
    expect(readSoundPreferences(saved)).toEqual({ enabled: false, master: 100, effects: 0, music: 0 });
    saved.setItem(SOUND_KEYS.music, 'Infinity');
    expect(readSoundPreferences(saved).music).toBe(0);
  });

  it('keeps mute defaults and usable writes when storage is denied', () => {
    expect(readSoundPreferences({ getItem: denied })).toEqual(DEFAULT_SOUND);
    expect(() => saveSoundSetting({ setItem: denied }, 'music', 15)).not.toThrow();
    expect(() => saveSoundSetting(undefined, 'enabled', true)).not.toThrow();
  });
});
