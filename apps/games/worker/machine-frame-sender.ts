import type { Body } from '../src/shared/machine.ts';
import type { DeliveryCheck } from '../src/shared/machine-delivery-checks.ts';
import { drainImpact } from '../src/shared/machine-impacts.ts';
import { machineSoundFrame } from '../src/shared/machine-sound-frame.ts';
import { fitSoundFrame } from '../src/shared/machine-sound-budget.ts';
import type { MachineSoundFrame } from '../src/shared/machine-sound-types.ts';
import { deltaFramePoses } from './machine-frame.ts';
import { fireMarks, type FireMark } from '../src/shared/machine-fire-state.ts';
import { blowingParts } from '../src/shared/machine-air-marks.ts';

export const FRAME_PAYLOAD_BUDGET = 60 * 1024;
// Budget audio against the baseline 15 Hz publication cadence, not physics callbacks.
type Marks = [string, FireMark][];
type Outcome = {
  won: boolean;
  progress: number[];
  signals: string[];
  deliveryChecks?: readonly DeliveryCheck[];
  impact?: number;
  audio?: MachineSoundFrame;
  marks?: Marks;
  air?: string[];
};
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
    budget = FRAME_PAYLOAD_BUDGET,
  ) {
    this.lastPayloadBytes = 0;
    if (this.waitFor(scope, now) > 0) return false;
    const { impact, audio: capturedAudio, marks: capturedMarks, air: capturedAir, ...state } = outcome;
    const marks = capturedMarks ?? fireMarks(live);
    const air = capturedAir ?? blowingParts(live);
    const value = {
      t: 'frame',
      frame: ++this.frame,
      ...state,
      ...identity,
      impact: impact ?? drainImpact(live),
      ...(marks.length ? { marks } : {}),
      ...(air.length ? { air } : {}),
      live: deltaFramePoses(live, this.frame, scope),
    };
    const baseBytes = this.encoder.encode(JSON.stringify(value)).byteLength;
    const limit = Math.floor((budget * Math.floor(1000 / 15)) / 1000);
    const audio = fitSoundFrame(capturedAudio ?? machineSoundFrame(live), limit - baseBytes);
    const payload = audio ? { ...value, audio } : value;
    const bytes = audio ? this.encoder.encode(JSON.stringify(payload)).byteLength : baseBytes;
    this.lastPayloadBytes = bytes;
    this.next.set(scope, now + (bytes * 1000) / budget);
    broadcast(payload);
    return true;
  }
}
