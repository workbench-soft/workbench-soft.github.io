import type { Part } from '../shared/machine.ts';
import type { ReplayIndex } from '../shared/machine-replay-index.ts';
import { replayFramePair } from '../shared/machine-replay-seek.ts';

export function sampleReplayParts(index: ReplayIndex, position: number, parts: Part[], signals: Set<string>) {
  const pair = replayFramePair(index, position),
    poses = index.poses,
    mix = pair.fraction;
  signals.clear();
  for (let i = 0; i < parts.length; i++) {
    const a = (pair.left * index.parts + i) * 6,
      b = (pair.right * index.parts + i) * 6,
      part = parts[i];
    part.x = poses[a] + (poses[b] - poses[a]) * mix;
    part.y = poses[a + 1] + (poses[b + 1] - poses[a + 1]) * mix;
    part.a = poses[a + 2] + (poses[b + 2] - poses[a + 2]) * mix;
    const bits = index.signals[pair.left * index.parts + i];
    if (bits & 1) signals.add(part.id);
    if (part.kind === 'manualSwitch') part.switchOn = Boolean(bits & 2);
  }
  return pair.tick;
}
