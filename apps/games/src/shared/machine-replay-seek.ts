import { REPLAY_BODY_STRIDE, type ReplayIndex } from './machine-replay-index.ts';

export function replayFramePair(index: ReplayIndex, position: number) {
  if (!Number.isFinite(position)) throw Error('Choose a valid replay position.');
  const tick = Math.max(0, Math.min(index.ticks[index.frames - 1], position));
  let left = 0,
    right = index.frames - 1;
  while (left < right) {
    const middle = Math.ceil((left + right) / 2);
    if (index.ticks[middle] <= tick) left = middle;
    else right = middle - 1;
  }
  const next = Math.min(left + 1, index.frames - 1),
    span = index.ticks[next] - index.ticks[left];
  return { tick, left, right: next, fraction: span ? (tick - index.ticks[left]) / span : 0 };
}
// Interpolation is presentation only. Recorded goals and victories come from fixed ticks.
export function replayPose(index: ReplayIndex, part: number, pair: ReturnType<typeof replayFramePair>) {
  if (!Number.isSafeInteger(part) || part < 0 || part >= index.parts) throw Error('Unknown replay part.');
  const a = (pair.left * index.parts + part) * REPLAY_BODY_STRIDE;
  const b = (pair.right * index.parts + part) * REPLAY_BODY_STRIDE;
  const get = (field: number) =>
    index.poses[a + field] + (index.poses[b + field] - index.poses[a + field]) * pair.fraction;
  return { x: get(0), y: get(1), a: get(2), vx: get(3), vy: get(4), spin: get(5) };
}

// Digital state holds the most recent sample; never reveal a future HIGH by interpolating.
export function replaySignal(index: ReplayIndex, part: number, pair: ReturnType<typeof replayFramePair>) {
  if (!Number.isSafeInteger(part) || part < 0 || part >= index.parts) throw Error('Unknown replay part.');
  return (index.signals[pair.left * index.parts + part] & 1) === 1;
}
