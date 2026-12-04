import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SoundEffects } from './sound.ts';
import type { SoundLevels } from './sound-settings.ts';
import type { MachineSoundImpact, MachineSoundLoop } from '../shared/machine-sound-types.ts';

const fake = vi.hoisted(() => {
  const engine = {
    setLevels: vi.fn<(levels: SoundLevels) => void>(),
    wake: vi.fn<() => void>(),
    setRunning: vi.fn<(running: boolean) => void>(),
    setLoops: vi.fn<(loops: MachineSoundLoop[]) => void>(),
    impact: vi.fn<(impact: MachineSoundImpact) => void>(),
    play: vi.fn<(kind: 'click' | 'signal' | 'victory') => void>(),
    silence: vi.fn<() => void>(),
    dispose: vi.fn<() => void>(),
  };
  return { engine, create: vi.fn<() => typeof engine>(() => engine) };
});
vi.mock('./sound-factory.ts', () => ({ createSoundEngine: fake.create }));
let saved: Map<string, string>;
beforeEach(() => {
  vi.clearAllMocks();
  saved = new Map();
  vi.stubGlobal('window', {
    AudioContext: vi.fn<() => void>(),
    localStorage: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('Gesture-gated local sound session', () => {
  it('does not allocate audio until enabled and a gesture unlocks the remembered preference', () => {
    const muted = new SoundEffects();
    muted.sync(true, true);
    muted.unlock();
    expect(fake.create).not.toHaveBeenCalled();
    saved.set('kinetic-sound', 'on');
    const sound = new SoundEffects();
    sound.sync(true, true);
    sound.setForeground(true);
    sound.frame(undefined, 0.8, true);
    expect(fake.create).not.toHaveBeenCalled();
    sound.unlock();
    sound.unlock();
    expect(fake.create).toHaveBeenCalledTimes(1);
    sound.frame(undefined, 0.8, true);
    expect(fake.engine.impact).toHaveBeenCalledWith({ id: 'legacy-impact', material: 'metal', level: 0.8 });
    expect(fake.engine.play).toHaveBeenCalledWith('signal');
  });

  it('drops paused, hidden and disconnected observations and resumes one existing engine', () => {
    const sound = new SoundEffects();
    sound.sync(true, true);
    sound.toggle();
    sound.setForeground(false);
    sound.frame(undefined, 1);
    expect(fake.engine.silence).toHaveBeenCalledOnce();
    expect(fake.engine.impact).not.toHaveBeenCalled();
    sound.setForeground(true);
    sound.sync(true, false);
    sound.frame(undefined, 1);
    expect(fake.engine.impact).not.toHaveBeenCalled();
    sound.victory();
    expect(fake.engine.play).toHaveBeenCalledWith('victory');
    sound.sync(false, false);
    sound.unlock();
    sound.frame(undefined, 1);
    sound.sync(true, true);
    expect(fake.create).toHaveBeenCalledTimes(1);
    sound.dispose();
    sound.unlock();
    sound.sync(true, true);
    expect(fake.engine.dispose).toHaveBeenCalledTimes(1);
    expect(fake.create).toHaveBeenCalledTimes(1);
  });

  it('preserves independent levels while muted without waking playback', () => {
    const sound = new SoundEffects();
    sound.sync(true, true);
    sound.toggle();
    sound.toggle();
    fake.engine.wake.mockClear();
    sound.setLevel('effects', 25);
    sound.setLevel('music', 0);
    sound.setVolume(35);
    sound.frame(undefined, 1, true);
    expect(fake.engine.wake).not.toHaveBeenCalled();
    expect(new SoundEffects().preferences).toEqual({ enabled: false, master: 35, effects: 25, music: 0 });
  });
});
