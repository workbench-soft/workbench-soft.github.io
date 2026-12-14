import type { Body } from '../src/shared/machine.ts';
import { drainImpact } from '../src/shared/machine-impacts.ts';
import { machineSoundFrame } from '../src/shared/machine-sound-frame.ts';
import type { RunTimebase } from '../src/shared/machine-run-timebase.ts';
import { FrameSender, type FrameIdentity } from './machine-frame-sender.ts';
import { fireMarks } from '../src/shared/machine-fire-state.ts';
import { blowingParts } from '../src/shared/machine-air-marks.ts';

import type { DeliveryCheck } from '../src/shared/machine-delivery-checks.ts';

type Outcome = { won: boolean; progress: number[]; signals: string[]; deliveryChecks?: readonly DeliveryCheck[] };
export function runFrameIdentity(clock: RunTimebase, controlRev: number): FrameIdentity {
  return { runId: clock.runId, tick: clock.tick, controlRev, elapsedMs: clock.elapsedMs };
}
export class RunFrames {
  private readonly sender = new FrameSender();
  private pending?: ReturnType<typeof setTimeout>;
  get lastPayloadBytes() {
    return this.sender.lastPayloadBytes;
  }
  clear() {
    if (this.pending !== undefined) clearTimeout(this.pending);
    this.pending = undefined;
  }
  send(live: Body[], outcome: Outcome, identity: FrameIdentity, broadcast: (value: unknown) => void, budget?: number) {
    return this.sender.send(live, outcome, broadcast, Date.now(), identity, live, budget);
  }
  paused(
    live: Body[],
    outcome: Outcome,
    identity: FrameIdentity,
    broadcast: (value: unknown) => void,
    budget?: number,
  ) {
    this.clear();
    // Capture only committed bodies. A subsequent Step may mutate the world while storage awaits.
    const snapshot = live.map((part) => ({ ...part }));
    const committed = {
      ...outcome,
      impact: drainImpact(live),
      audio: machineSoundFrame(live),
      marks: fireMarks(live),
      air: blowingParts(live),
    };
    const publish = () => {
      if (this.sender.send(snapshot, committed, broadcast, Date.now(), identity, live, budget))
        this.pending = undefined;
      else this.pending = setTimeout(publish, Math.max(1, Math.ceil(this.sender.waitFor(live))));
    };
    publish();
  }
}
