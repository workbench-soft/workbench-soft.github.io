import type { Body } from './machine.ts';
import { drainSoundImpacts } from './machine-sound-impacts.ts';
import { machineSoundLoops } from './machine-sound-loops.ts';
import type { MachineSoundFrame } from './machine-sound-types.ts';

export function machineSoundFrame(items: Body[]): MachineSoundFrame {
  return { impacts: drainSoundImpacts(items), loops: machineSoundLoops(items) };
}
