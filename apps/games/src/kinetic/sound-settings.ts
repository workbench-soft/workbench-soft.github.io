import { normalizeVolume, readVolume, VOLUME_KEY } from './sound-preferences.ts';

export type SoundLevels = { master: number; effects: number; music: number };
export type SoundChannel = keyof SoundLevels;
export type SoundPreferences = SoundLevels & { enabled: boolean };
export const SOUND_KEYS = { master: VOLUME_KEY, effects: 'kinetic-effects-volume', music: 'kinetic-music-volume' };
export const DEFAULT_SOUND: SoundPreferences = { enabled: false, master: 100, effects: 100, music: 0 };
type StorageReader = Pick<Storage, 'getItem'> | undefined;
type StorageWriter = Pick<Storage, 'setItem'> | undefined;

function readChannel(storage: StorageReader, channel: SoundChannel) {
  try {
    const raw = storage?.getItem(SOUND_KEYS[channel]);
    const value = raw?.trim() ? Number(raw) : NaN;
    return Number.isFinite(value) ? normalizeVolume(value) : DEFAULT_SOUND[channel];
  } catch {
    return DEFAULT_SOUND[channel];
  }
}

export function readSoundPreferences(storage: StorageReader, failed?: (key: string) => void): SoundPreferences {
  const reader = storage && {
    getItem(key: string) {
      try {
        return storage.getItem(key);
      } catch {
        failed?.(key);
        return null;
      }
    },
  };
  return {
    enabled: reader?.getItem('kinetic-sound') === 'on',
    master: readVolume(reader),
    effects: readChannel(reader, 'effects'),
    music: readChannel(reader, 'music'),
  };
}

export function saveSoundSetting(storage: StorageWriter, key: SoundChannel | 'enabled', value: number | boolean) {
  if (!storage) return false;
  try {
    if (key === 'enabled') storage.setItem('kinetic-sound', value ? 'on' : 'off');
    else storage.setItem(SOUND_KEYS[key], String(normalizeVolume(Number(value))));
    return true;
  } catch {
    return false;
  }
}
