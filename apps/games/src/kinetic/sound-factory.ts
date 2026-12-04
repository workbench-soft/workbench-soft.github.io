import { SoundEngine } from './sound-engine.ts';

export function createSoundEngine(): SoundEngine | undefined {
  let context: AudioContext | undefined;
  try {
    context = new AudioContext();
    return new SoundEngine(context);
  } catch {
    try {
      void context?.close().catch(() => {});
    } catch {
      /* A failed context may already be closed. */
    }
    return;
  }
}
