import type { MachineSoundFrame } from '../shared/machine-sound-types.ts';
import type { SoundRuntime } from './sound-runtime.ts';

export function playSoundFrame(engine: SoundRuntime, audio?: MachineSoundFrame, impact = 0, signal = false) {
  engine.setLoops(audio?.loops ?? []);
  if (audio) for (const event of audio.impacts.slice(0, 3)) engine.impact(event);
  else engine.impact({ id: 'legacy-impact', material: 'metal', level: impact });
  if (signal) engine.play('signal');
}
