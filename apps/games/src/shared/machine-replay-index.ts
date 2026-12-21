import { createRun, advanceRun } from './machine-run-lifecycle.ts';
import { applySwitchEvent } from './machine-run-switch-events.ts';
import { drainImpact } from './machine-impacts.ts';
import { drainSoundImpacts } from './machine-sound-impacts.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { finiteReplayBody } from './machine-replay-sample.ts';
import { validateReplayDocument, type ReplayDocument } from './machine-replay-document.ts';
import { prepareSpace } from './spatial/rapier-load.ts';

export const REPLAY_SAMPLE_TICKS = 4;
export const REPLAY_BODY_STRIDE = 6;
export const REPLAY_INDEX_BYTES = 16 * 1024 * 1024;
export type ReplayIndex = {
  ticks: Uint16Array;
  poses: Float32Array;
  signals: Uint8Array; // Per sample/part: bit 0 = HIGH; bit 1 = actual manual switch position.
  parts: number;
  frames: number;
  won: boolean;
};
type Hooks = { progress?: (tick: number) => void; yield?: () => Promise<void>; cancelled?: () => boolean };

export async function buildReplayIndex(value: ReplayDocument, hooks: Hooks = {}): Promise<ReplayIndex> {
  const checkCancellation = () => {
    if (hooks.cancelled?.()) throw Error('Replay preparation cancelled.');
  };
  checkCancellation();
  const replay = await validateReplayDocument(value),
    { design, level } = replay.blueprint;
  checkCancellation();
  const end = replay.checkpoint.tick,
    parts = design.parts.length;
  const capacity = Math.ceil(end / REPLAY_SAMPLE_TICKS) + 1;
  const bytes = capacity * (2 + parts * (REPLAY_BODY_STRIDE * 4 + 1));
  if (bytes > REPLAY_INDEX_BYTES) throw Error('This replay exceeds the bounded preview memory.');
  await prepareSpace(design);
  checkCancellation();
  const ticks = new Uint16Array(capacity),
    poses = new Float32Array(capacity * parts * REPLAY_BODY_STRIDE),
    signals = new Uint8Array(capacity * parts);
  const live = createRun(design),
    events = replay.checkpoint.switchEvents ?? [];
  let frames = 0,
    nextEvent = 0,
    won = false,
    yielded = performance.now();
  const inputs = (tick: number) => {
    while (events[nextEvent]?.tick === tick)
      if (!applySwitchEvent(live, events[nextEvent++])) throw Error('Replay input target is unavailable.');
  };
  const sample = (tick: number) => {
    ticks[frames] = tick;
    for (let i = 0; i < parts; i++) {
      const p = live[i],
        offset = (frames * parts + i) * REPLAY_BODY_STRIDE;
      if (!finiteReplayBody(p)) throw Error('Replay physics produced an invalid pose.');
      poses[offset] = p.x;
      poses[offset + 1] = p.y;
      poses[offset + 2] = p.a;
      poses[offset + 3] = p.vx;
      poses[offset + 4] = p.vy;
      poses[offset + 5] = p.spin;
      signals[frames * parts + i] = Number(hasSignal(live, p.id)) | (p.kind === 'manualSwitch' && p.switchOn ? 2 : 0);
    }
    frames++;
  };
  inputs(0);
  sample(0);
  for (let tick = 1; tick <= end; tick++) {
    checkCancellation();
    won = advanceRun(live, design, level);
    if (!live.every(finiteReplayBody)) throw Error('Replay physics produced an invalid pose.');
    if (won && (tick !== end || replay.checkpoint.phase !== 'victory'))
      throw Error('Replay reached an unexpected result.');
    inputs(tick);
    if (tick % REPLAY_SAMPLE_TICKS === 0 || tick === end) {
      sample(tick);
      drainImpact(live);
      drainSoundImpacts(live);
    }
    if (performance.now() - yielded >= 8) {
      hooks.progress?.(tick);
      await hooks.yield?.();
      yielded = performance.now();
    }
  }
  checkCancellation();
  if (won !== (replay.checkpoint.phase === 'victory')) throw Error('The recorded result could not be reproduced.');
  hooks.progress?.(end);
  return { ticks, poses, signals, parts, frames, won };
}
