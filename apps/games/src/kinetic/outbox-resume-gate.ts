import type { ResumeReceipts } from '../shared/machine-resume.ts';
import type { EditFlight } from './outbox-flight.ts';
import type { Link } from './outbox-link.ts';
import type { DraftCause } from './outbox-queue.ts';
import { RESUME_WAIT, resumeDecision } from './outbox-resume.ts';
import { supportsVersionedEdits } from './revision-sync.ts';

/**
 * Once per connection, asks the room about every waiting command and holds
 * replay until it answers. With no answer (an older Worker) it falls back to
 * the exact replay of the head command.
 */
export class ResumeGate {
  private started = false;
  private timer?: ReturnType<typeof setTimeout>;
  private cause?: DraftCause;

  start(flight: EditFlight, link: Link, lastRev: number | undefined, expire: () => void) {
    if (this.started || lastRev === undefined || !supportsVersionedEdits(flight.revision)) return;
    this.started = true;
    if (!link.resume || !flight.pending) return;
    flight.holding = true;
    this.timer = setTimeout(expire, RESUME_WAIT);
    link.resume(
      flight.queue.map((entry) => entry.command.commandId),
      lastRev,
    );
  }

  /** Returns true when the answer changed the flight. `undefined` means the wait expired. */
  apply(flight: EditFlight, answer?: ResumeReceipts): boolean {
    const head = flight.pending;
    if (!flight.holding || !head) return false;
    const decision = answer ? resumeDecision(head, answer) : { kind: 'send' as const };
    if (decision.kind === 'wait') return false;
    clearTimeout(this.timer);
    flight.holding = false;
    if (decision.kind === 'ambiguous') this.cause = 'ambiguous';
    if (decision.kind !== 'send') flight.accept(decision.receipt);
    return true;
  }

  /** The reason the next settlement makes drafts, read once. */
  takeCause() {
    const cause = this.cause;
    this.cause = undefined;
    return cause;
  }

  stop(flight: EditFlight) {
    clearTimeout(this.timer);
    flight.holding = this.started = false;
  }
}
