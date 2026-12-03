import type { Body } from '../src/shared/machine.ts';
import { drainImpact } from '../src/shared/machine-impacts.ts';
import { deltaFramePoses } from './machine-frame.ts';

export const FRAME_PAYLOAD_BUDGET = 60 * 1024;
type Outcome = { won: boolean; progress: number[]; signals: string[] };

export class FrameSender {
  private frame = 0;
  lastPayloadBytes = 0;
  private readonly next = new WeakMap<Body[], number>();
  private readonly encoder = new TextEncoder();

  send(live: Body[], outcome: Outcome, broadcast: (value: unknown) => void, now = Date.now()) {
    this.lastPayloadBytes = 0;
    if (now < (this.next.get(live) ?? -Infinity)) return false;
    const value = {
      t: 'frame',
      frame: ++this.frame,
      ...outcome,
      impact: drainImpact(live),
      live: deltaFramePoses(live, this.frame),
    };
    const bytes = this.encoder.encode(JSON.stringify(value)).byteLength;
    this.lastPayloadBytes = bytes;
    this.next.set(live, now + (bytes * 1000) / FRAME_PAYLOAD_BUDGET);
    broadcast(value);
    return true;
  }
}
