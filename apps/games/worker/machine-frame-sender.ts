import type { Body } from '../src/shared/machine.ts';
import { drainImpact } from '../src/shared/machine-impacts.ts';
import { machineSoundFrame } from '../src/shared/machine-sound-frame.ts';
import { fitSoundFrame } from '../src/shared/machine-sound-budget.ts';
import type { MachineSoundFrame } from '../src/shared/machine-sound-types.ts';
import { deltaFramePoses } from './machine-frame.ts';

export const FRAME_PAYLOAD_BUDGET = 60 * 1024;
// setInterval rounds the 15 Hz simulation interval down to whole milliseconds.
const AUDIO_FRAME_LIMIT = Math.floor((FRAME_PAYLOAD_BUDGET * Math.floor(1000 / 15)) / 1000);
type Outcome = { won: boolean; progress: number[]; signals: string[]; impact?: number; audio?: MachineSoundFrame };
export type FrameIdentity = { runId?: string; tick: number; controlRev: number; elapsedMs: number };

export class FrameSender {
  private frame = 0;
  lastPayloadBytes = 0;
  private readonly next = new WeakMap<Body[], number>();
  private readonly encoder = new TextEncoder();

  waitFor(live: Body[], now = Date.now()) {
    return Math.max(0, (this.next.get(live) ?? now) - now);
  }
  send(
    live: Body[],
    outcome: Outcome,
    broadcast: (value: unknown) => void,
    now = Date.now(),
    identity?: FrameIdentity,
    scope = live,
  ) {
    this.lastPayloadBytes = 0;
    if (this.waitFor(scope, now) > 0) return false;
    const { impact, audio: capturedAudio, ...state } = outcome;
    const value = {
      t: 'frame',
      frame: ++this.frame,
      ...state,
      ...identity,
      impact: impact ?? drainImpact(live),
      live: deltaFramePoses(live, this.frame, scope),
    };
    const baseBytes = this.encoder.encode(JSON.stringify(value)).byteLength;
    const audio = fitSoundFrame(capturedAudio ?? machineSoundFrame(live), AUDIO_FRAME_LIMIT - baseBytes);
    const payload = audio ? { ...value, audio } : value;
    const bytes = audio ? this.encoder.encode(JSON.stringify(payload)).byteLength : baseBytes;
    this.lastPayloadBytes = bytes;
    this.next.set(scope, now + (bytes * 1000) / FRAME_PAYLOAD_BUDGET);
    broadcast(payload);
    return true;
  }
}
