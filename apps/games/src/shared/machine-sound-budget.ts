import type { MachineSoundFrame } from './machine-sound-types.ts';

const encoder = new TextEncoder();
const PROPERTY_BYTES = 9; // Comma, quoted audio key and colon.

export function fitSoundFrame(source: MachineSoundFrame, remainingBytes: number): MachineSoundFrame | undefined {
  const audio = { impacts: source.impacts.slice(0, 3), loops: source.loops.slice(0, 4) };
  while (PROPERTY_BYTES + encoder.encode(JSON.stringify(audio)).byteLength > remainingBytes) {
    // The producer orders both queues by importance; protect continuous devices first.
    if (audio.impacts.length) audio.impacts.pop();
    else if (audio.loops.length) audio.loops.pop();
    else return;
  }
  return audio;
}
