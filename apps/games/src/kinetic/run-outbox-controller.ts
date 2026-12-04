import type { RunOperation } from '../shared/machine-run-control-command.ts';
import { RunFlight, type RunSnapshot, type RunReceipt } from './run-outbox-flight.ts';
import type { RunOutboxStorage } from './run-outbox-storage.ts';
import type { RunStatus } from './run-control-state.ts';
import { runOutboxStatus, runResultMessage, sendRunWithTimeout } from './run-outbox-status.ts';

type Link = { send: (value: object) => void; reconnect: () => void };
type Storage = Pick<RunOutboxStorage, 'read' | 'stage' | 'settle'>;
export class RunOutboxController {
  private ready = false;
  private busy = false;
  private failed = false;
  private link?: Link;
  private timer?: ReturnType<typeof setTimeout>;
  constructor(
    readonly flight: RunFlight,
    private readonly storage: Storage,
    private readonly changed: (status: RunStatus, message?: string) => void,
  ) {}
  get blocked() {
    return !this.ready || this.busy || this.failed || !!this.flight.pending;
  }
  async load() {
    try {
      this.flight.restore(await this.storage.read(this.flight.room, this.flight.actor));
      this.ready = true;
    } catch {
      this.failed = true;
    }
    this.pump();
  }
  snapshot(value: RunSnapshot | undefined, link: Link) {
    this.flight.snapshot = value;
    this.link = link;
    this.pump();
  }
  disconnect() {
    this.link = undefined;
    this.flight.snapshot = undefined;
    clearTimeout(this.timer);
    this.timer = undefined;
    this.pump();
  }
  submit(op: RunOperation, id = crypto.randomUUID()) {
    if (this.blocked || !this.link) return false;
    const entry = this.flight.create(op, id);
    if (!entry) return false;
    this.busy = true;
    this.pump();
    void this.stage(entry);
    return true;
  }
  accept(result: RunReceipt) {
    if (this.flight.accept(result)) this.pump();
  }
  private async stage(entry: NonNullable<RunFlight['pending']>) {
    try {
      const inserted = await this.storage.stage(entry);
      this.flight.restore(inserted ? entry : await this.storage.read(entry.room, entry.actor));
      if (!inserted)
        this.changed('pending', 'Another tab has a pending simulation action. Recovering that action first.');
    } catch {
      this.failed = true;
    } finally {
      this.busy = false;
      this.pump();
    }
  }
  private pump() {
    const f = this.flight;
    const status = runOutboxStatus(this.ready, this.busy, this.failed, !!this.link, f);
    this.changed(
      status,
      this.failed ? 'Simulation storage is unavailable. Reload to recover the pending action.' : undefined,
    );
    if ((this.blocked && (!this.ready || this.busy || this.failed)) || !this.link) return;
    if (f.canSettle) {
      clearTimeout(this.timer);
      this.timer = undefined;
      this.busy = true;
      void this.settle();
    } else if (f.replay && !this.timer)
      sendRunWithTimeout(this.link, f.replay, (timer) => {
        this.timer = timer;
      });
  }
  private async settle() {
    const message = runResultMessage(this.flight.receipt!, this.flight.pending!.command.op);
    try {
      this.flight.restore(await this.storage.settle(this.flight.pending!));
      this.changed('idle', message);
    } catch {
      this.failed = true;
    } finally {
      this.busy = false;
      this.pump();
    }
  }
}
