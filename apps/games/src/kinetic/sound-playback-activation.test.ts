import { afterEach, expect, it, vi } from 'vitest';
import { SoundPlayback } from './sound-playback.ts';
import { playSoundFrame } from './sound-playback-frame.ts';
import { TestAudioContext, deferred } from './sound-engine-test-context.ts';

afterEach(() => vi.unstubAllGlobals());

it.each(['run', 'volume'] as const)(
  'wakes the real engine when a %s update arrives between engine construction and native resume',
  async (update) => {
    const context = new TestAudioContext(),
      resume = deferred();
    context.state = 'suspended';
    context.resumeAction = () => resume.promise;
    function Context() {
      return context.api();
    }
    vi.stubGlobal('AudioContext', Context);
    vi.stubGlobal('window', { AudioContext: Context });
    const levels = { enabled: true, master: 100, effects: 100, music: 0 };
    const sound = new SoundPlayback(levels, vi.fn<() => void>());
    try {
      sound.sync(true, update === 'volume');
      sound.unlock();
      await vi.waitFor(() => expect(sound.engine).toBeDefined());
      expect(sound.status).toBe('loading');
      if (update === 'run') sound.sync(true, true);
      else {
        levels.effects = 35;
        sound.apply();
      }
      expect(context.active()).toHaveLength(0);
      context.setState('running');
      resume.finish();
      await vi.waitFor(() => expect(sound.status).toBe('ready'));
      expect(sound.needsEffects).toBe(true);
      playSoundFrame(sound.engine!, { impacts: [], loops: [{ id: 'fan', kind: 'fan', speed: 1 }] });
      expect(context.active()).toHaveLength(1);
      expect(context.resumes).toBe(1);
      sound.sync(true, false);
      context.advance(1);
      expect(context.active()).toHaveLength(0);
    } finally {
      sound.dispose();
    }
    expect(context.closes).toBe(1);
  },
);
