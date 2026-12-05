import type { SoundEngine } from './sound-engine.ts';

export type SoundRuntime = Pick<
  SoundEngine,
  'setLevels' | 'setRunning' | 'setLoops' | 'impact' | 'play' | 'silence' | 'wake' | 'dispose'
>;

export function closeSoundContext(context?: AudioContext) {
  try {
    void context?.close().catch(() => {});
  } catch {
    // A failed or interrupted context may already be closed.
  }
}
