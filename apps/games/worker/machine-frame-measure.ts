import { advanceRun, createRun } from '../src/shared/machine-run-lifecycle.ts';
import type { Blueprint } from '../src/shared/machine.ts';
import { FrameSender } from './machine-frame-sender.ts';

/** Bytes of each 15 Hz run frame for `seconds` of a free-play run: the first keyframe and the mean. */
export function frameBytes(design: Blueprint, seconds: number) {
  const live = createRun(design);
  const sender = new FrameSender();
  const sizes: number[] = [];
  for (let tick = 1; tick <= seconds * 60; tick++) {
    advanceRun(live, design, -1);
    if (tick % 4) continue;
    sender.send(live, { won: false, progress: [], signals: [] }, () => {}, tick * 1000);
    sizes.push(sender.lastPayloadBytes);
  }
  return { first: sizes[0]!, mean: Math.round(sizes.reduce((a, b) => a + b, 0) / sizes.length) };
}
