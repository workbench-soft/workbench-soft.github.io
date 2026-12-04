import { EditFlight, type Receipt, type Revision } from './outbox-flight.ts';
import { stagePending, settlePending, type Storage, type SettledEdit } from './outbox-operations.ts';
import { saveStatus, type SaveFlags, type SaveStatus } from './save-status.ts';
import { sendWithTimeout, type Link } from './outbox-link.ts';
import { rejectStage, reportEditSettlement, settlementOutcome, type EditSettlement } from './outbox-settlement.ts';
export class DurableEditController {
  private readonly flags: SaveFlags = { ready: false, busy: false, failed: false };
  private link?: Link;
  private timer?: ReturnType<typeof setTimeout>;
  constructor(
    private readonly flight: EditFlight,
    private readonly storage: Storage,
    private readonly notice: (message: string) => void,
    private readonly onStatus?: (status: SaveStatus) => void,
    private readonly onCommitted?: SettledEdit,
    private readonly onSettled?: EditSettlement,
  ) {}
  get blocked() {
    return !this.flags.ready || this.flags.busy || this.flags.failed || !!this.flight.pending;
  }
  async load() {
    try {
      this.flight.restore(await this.storage.read(this.flight.room, this.flight.actor));
      this.flags.ready = true;
      this.pump();
    } catch {
      this.fail();
    }
  }
  snapshot(revision: Revision | undefined, link: Link) {
    this.flight.revision = revision;
    this.link = link;
    this.pump();
  }
  disconnect() {
    this.link = undefined;
    this.flight.revision = undefined;
    clearTimeout(this.timer);
    this.timer = undefined;
    this.pump();
  }
  submit(edit: object, id = crypto.randomUUID()): boolean {
    if (this.blocked || !this.link) return false;
    const entry = this.flight.create(structuredClone(edit), id);
    if (!entry) return false;
    this.flags.outcome = undefined;
    this.flags.busy = true;
    this.pump();
    void this.stage(entry);
    return true;
  }
  private async stage(entry: NonNullable<EditFlight['pending']>) {
    try {
      const { inserted, pending } = await stagePending(this.storage, entry);
      this.flight.restore(pending);
      if (!inserted) rejectStage(this.notice, this.onSettled, entry.command.edit);
    } catch {
      this.fail();
    } finally {
      this.flags.busy = false;
      this.pump();
    }
  }
  accept(receipt: Receipt) {
    if (this.flight.accept(receipt)) this.pump();
  }
  private pump() {
    this.onStatus?.(saveStatus(this.flags, !!this.link, this.flight.status));
    if (!this.flags.ready || this.flags.busy || this.flags.failed || !this.link) return;
    const command = this.flight.replay;
    if (!command && this.flight.status !== 'pending') {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
    if (this.flight.canSettle) {
      this.flags.busy = true;
      void this.settle();
    } else if (command && !this.timer) this.timer = sendWithTimeout(this.link, command);
  }
  private async settle() {
    const pending = this.flight.pending!;
    const receipt = this.flight.receipt!;
    try {
      this.flight.restore(await settlePending(this.storage, pending, receipt));
      this.flags.outcome = settlementOutcome(receipt);
      if (this.flags.outcome) this.notice('Edit rejected. Your original change was retained locally.');
      reportEditSettlement(this.onCommitted, this.onSettled, pending, receipt);
    } catch {
      this.fail();
    } finally {
      this.flags.busy = false;
      this.pump();
    }
  }
  private fail() {
    this.flags.failed = true;
    this.pump();
    this.notice('Local edit storage is unavailable. Reload to recover pending edits before editing again.');
  }
}
