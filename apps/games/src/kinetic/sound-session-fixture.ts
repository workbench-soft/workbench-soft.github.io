import { vi } from 'vitest';
import { TestAudioContext } from './sound-engine-test-context.ts';
import type { SoundRuntime } from './sound-runtime.ts';
import type { SoundEngineState } from './sound-engine-state.ts';

export const sessionEngine = {
  setLevels: vi.fn<SoundRuntime['setLevels']>(),
  wake: vi.fn<SoundRuntime['wake']>(),
  setRunning: vi.fn<SoundRuntime['setRunning']>(),
  setLoops: vi.fn<SoundRuntime['setLoops']>(),
  impact: vi.fn<SoundRuntime['impact']>(),
  play: vi.fn<SoundRuntime['play']>(),
  silence: vi.fn<SoundRuntime['silence']>(),
  dispose: vi.fn<SoundRuntime['dispose']>(),
};
export const sessionFactory =
  vi.fn<(context: AudioContext, state: (value: SoundEngineState) => void) => Promise<SoundRuntime>>();

export function sessionFixture() {
  vi.clearAllMocks();
  sessionFactory.mockReset().mockResolvedValue(sessionEngine);
  const saved = new Map<string, string>();
  const contexts: TestAudioContext[] = [];
  const failures = new Set<string>();
  function Context() {
    const context = new TestAudioContext();
    contexts.push(context);
    return context.api();
  }
  vi.stubGlobal('AudioContext', Context);
  vi.stubGlobal('window', {
    AudioContext: Context,
    localStorage: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => {
        if (failures.has(key)) throw new Error('Storage denied');
        saved.set(key, value);
      },
    },
  });
  return { saved, contexts, failures };
}
