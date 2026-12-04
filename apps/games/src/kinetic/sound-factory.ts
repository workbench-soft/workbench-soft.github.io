import type { SoundEngineState } from './sound-engine-state.ts';
import type { SoundRuntime } from './sound-runtime.ts';

export async function createSoundEngine(
  context: AudioContext,
  state: (value: SoundEngineState) => void,
): Promise<SoundRuntime> {
  const { SoundEngine } = await import('./sound-engine.ts');
  return new SoundEngine(context, state);
}
