import { afterEach, describe, expect, it, vi } from 'vitest';
import { SoundEffects } from './sound.ts';
import { sessionFixture } from './sound-session-fixture.ts';
afterEach(() => vi.unstubAllGlobals());

describe('Truthful mixer persistence', () => {
  it('retains each unsaved key until that key succeeds, including an unchanged-value retry', () => {
    const fixture = sessionFixture();
    const sound = new SoundEffects();
    fixture.failures.add('kinetic-effects-volume');
    fixture.failures.add('kinetic-music-volume');
    sound.setLevel('effects', 25);
    sound.setLevel('music', 15);
    sound.setVolume(35);
    expect(sound.saved).toBe(false);
    expect(sound.preferences).toEqual({ enabled: false, master: 35, effects: 25, music: 15 });
    fixture.failures.delete('kinetic-effects-volume');
    sound.setLevel('effects', 25);
    expect(sound.saved).toBe(false);
    fixture.failures.delete('kinetic-music-volume');
    sound.setLevel('music', 15);
    expect(sound.saved).toBe(true);
    expect(new SoundEffects().preferences).toEqual(sound.preferences);
    sound.dispose();
  });
  it('keeps controls usable when the browser denies access to storage itself', () => {
    sessionFixture();
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('Denied');
      },
    });
    const sound = new SoundEffects();
    sound.setLevel('effects', 20);
    expect(sound.saved).toBe(false);
    expect(sound.preferences.effects).toBe(20);
    sound.dispose();
  });
  it('does not write or notify when a successfully saved value is unchanged', () => {
    const fixture = sessionFixture();
    const sound = new SoundEffects();
    sound.setLevel('effects', 20);
    const render = vi.fn<() => void>();
    const unsubscribe = sound.subscribe(render);
    fixture.failures.add('kinetic-effects-volume');
    sound.setLevel('effects', 20);
    expect(sound.saved).toBe(true);
    expect(render).not.toHaveBeenCalled();
    unsubscribe();
    sound.dispose();
  });
  it('keeps unread defaults unsaved until each setting has actually been written', () => {
    const fixture = sessionFixture();
    const read = window.localStorage.getItem;
    window.localStorage.getItem = () => {
      throw new Error('Read denied');
    };
    const sound = new SoundEffects();
    expect(sound.saved).toBe(false);
    expect(sound.preferences).toEqual({ enabled: false, master: 100, effects: 100, music: 0 });
    sound.setVolume(35);
    sound.setLevel('effects', 100);
    sound.toggle();
    expect(sound.saved).toBe(false);
    expect(fixture.saved.get('kinetic-effects-volume')).toBe('100');
    expect(fixture.saved.has('kinetic-music-volume')).toBe(false);
    sound.setLevel('music', 0);
    expect(sound.saved).toBe(true);
    window.localStorage.getItem = read;
    expect(new SoundEffects().preferences).toEqual(sound.preferences);
    sound.dispose();
  });
});
