import { browserStorage } from './library-preferences.ts';
import { SoundPreferenceStore } from './sound-preference-store.ts';
import type { SoundEffects } from './sound.ts';

const lastLevelKey = 'kinetic-last-music-volume';

export function lastMusicLevel() {
  try {
    const saved = Number(browserStorage()?.getItem(lastLevelKey));
    if (saved > 0 && saved <= 100) return saved;
  } catch {
    // Blocked storage still allows volume changes here.
  }
  return 35;
}

export function rememberMusicLevel(level: number) {
  try {
    browserStorage()?.setItem(lastLevelKey, String(level));
  } catch {
    // The current page still retains the last volume.
  }
}

export function soundtrackPreferences(sound?: SoundEffects) {
  if (sound) {
    return {
      values: sound.preferences,
      setMusic(level: number) {
        sound.setLevel('music', level);
        if (level && !sound.enabled) sound.toggle();
        if (level && !sound.volume) sound.setVolume(100);
      },
    };
  }
  const menu = new SoundPreferenceStore();
  return {
    values: menu.values,
    setMusic(level: number) {
      menu.set('music', level);
      if (level && !menu.values.enabled) menu.set('enabled', true);
      if (level && !menu.values.master) menu.set('master', 100);
    },
  };
}
