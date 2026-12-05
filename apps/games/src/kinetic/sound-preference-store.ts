import { browserStorage } from './library-preferences.ts';
import { normalizeVolume } from './sound-preferences.ts';
import { readSoundPreferences, saveSoundSetting, SOUND_KEYS, type SoundChannel } from './sound-settings.ts';

export class SoundPreferenceStore {
  private readonly storage = browserStorage();
  private readonly unsaved = new Set<string>();
  readonly values = readSoundPreferences(this.storage, (key) => this.unsaved.add(key));
  saved = Boolean(this.storage) && this.unsaved.size === 0;

  set(key: SoundChannel | 'enabled', value: number | boolean) {
    const storageKey = key === 'enabled' ? 'kinetic-sound' : SOUND_KEYS[key];
    const next = key === 'enabled' ? Boolean(value) : normalizeVolume(Number(value));
    if (this.values[key] === next && !this.unsaved.has(storageKey)) return false;
    if (key === 'enabled') this.values.enabled = Boolean(next);
    else this.values[key] = Number(next);
    if (saveSoundSetting(this.storage, key, next)) this.unsaved.delete(storageKey);
    else this.unsaved.add(storageKey);
    this.saved = Boolean(this.storage) && this.unsaved.size === 0;
    return true;
  }
}
