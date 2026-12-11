import { EditFlight, type Receipt, type Revision } from './outbox-flight.ts';
import { stagePending, type Storage, type SettledEdit } from './outbox-operations.ts';
import { saveStatus, type SaveFlags, type SaveStatus } from './save-status.ts';
import { sendWithTimeout, type Link } from './outbox-link.ts';
import { rejectStage, type EditSettlement } from './outbox-settlement.ts';
import { QUEUE_LIMIT } from './outbox-queue.ts';
import { ResumeGate } from './outbox-resume-gate.ts';
import { settleFlight } from './outbox-settle-flight.ts';
import { outboxQueueCopy } from './outbox-queue-copy.ts';
import type { ResumeReceipts } from '../shared/machine-resume.ts';
export class DurableEditController {
  private readonly flags: SaveFlags = { ready: false, busy: false, failed: false };
  private readonly gate = new ResumeGate();
  private link?: Link;
  private timer?: ReturnType<typeof setTimeout>;
  constructor(
    private readonly flight: EditFlight,
    private readonly storage: Storage,
    private readonly notice: (message: string) => void,
    private readonly onStatus?: (status: SaveStatus, queued: number) => void,
    private readonly onCommitted?: SettledEdit,
    private readonly onSettled?: EditSettlement,
  ) {}
  get blocked() {
    return !this.flags.ready || this.flags.busy || this.flags.failed || !!this.flight.pending;
  }
  get accepting() {
    return this.flags.ready && !this.flags.busy && !this.flags.failed && this.flight.queue.length < QUEUE_LIMIT;
  }
  async load() {
    await this.run(async () => {
      this.flight.restore(await this.storage.readQueue(this.flight.room, this.flight.actor));
      this.flags.ready = true;
    });
  }
  snapshot(revision: Revision | undefined, link: Link) {
    this.flight.revision = revision;
    this.link = link;
    if (this.flags.ready && revision) this.gate.start(this.flight, link, revision.rev, () => this.receipts());
    this.pump();
  }
  receipts(answer?: ResumeReceipts) {
    if (this.gate.apply(this.flight, answer)) this.pump();
  }
  disconnect() {
    this.link = undefined;
    this.flight.revision = undefined;
    this.gate.stop(this.flight);
    this.stopTimer();
    this.pump();
  }
  submit(edit: object, id = crypto.randomUUID()): boolean {
    if (!this.accepting || !this.link) return false;
    const queue = this.flight.queue;
    const entry = this.flight.create(structuredClone(edit), id);
    if (!entry) return false;
    this.flags.outcome = undefined;
    void this.run(async () => {
      const staged = await stagePending(this.storage, entry, queue);
      this.flight.restore(staged.queue);
      if (!staged.inserted) rejectStage(this.notice, this.onSettled, entry.command.edit);
    });
    return true;
  }
  accept(receipt: Receipt) {
    if (this.flight.accept(receipt)) this.pump();
  }
  private pump() {
    this.onStatus?.(saveStatus(this.flags, !!this.link, this.flight.status), this.flight.queue.length);
    if (!this.flags.ready || this.flags.busy || this.flags.failed || !this.link) return;
    const command = this.flight.replay;
    if (!command && this.flight.status !== 'pending') this.stopTimer();
    if (this.flight.canSettle) void this.run(() => this.settle());
    else if (command && !this.timer) this.timer = sendWithTimeout(this.link, command);
  }
  private async settle() {
    const cause = this.gate.takeCause();
    this.flags.outcome = await settleFlight(this.storage, this.flight, cause, this.onCommitted, this.onSettled);
    this.stopTimer();
    if (cause === 'ambiguous') this.notice(outboxQueueCopy().ambiguous);
    else if (this.flags.outcome) this.notice('Edit rejected. Your original change was retained locally.');
  }
  private stopTimer() {
    clearTimeout(this.timer);
    this.timer = undefined;
  }
  private async run(task: () => Promise<void>) {
    this.flags.busy = true;
    this.pump();
    try {
      await task();
    } catch {
      this.flags.failed = true;
      this.notice('Local edit storage is unavailable. Reload to recover pending edits before editing again.');
    } finally {
      this.flags.busy = false;
      this.pump();
    }
  }
}
