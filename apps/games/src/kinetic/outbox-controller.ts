import { EditFlight, type Receipt, type Revision } from './outbox-flight.ts';
import type { OutboxStorage } from './outbox-storage.ts';
import type { EditEnvelope } from '../shared/machine-edit-envelope.ts';
type Storage = Pick<OutboxStorage, 'read' | 'stage' | 'settle'>;
type Link = { send: (command: EditEnvelope) => void; reconnect: () => void };
export class DurableEditController {
  private ready = false;
  private busy = false;
  private failed = false;
  private link?: Link;
  private timer?: ReturnType<typeof setTimeout>;
  constructor(
    private readonly flight: EditFlight,
    private readonly storage: Storage,
    private readonly notice: (message: string) => void,
  ) {}
  get blocked() {
    return !this.ready || this.busy || this.failed || !!this.flight.pending;
  }
  async load() {
    try {
      this.flight.restore(await this.storage.read(this.flight.room, this.flight.actor));
      this.ready = true;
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
  }
  submit(edit: object, id = crypto.randomUUID()): boolean {
    if (this.blocked || !this.link) return false;
    const entry = this.flight.create(structuredClone(edit), id);
    if (!entry) return false;
    this.busy = true;
    void this.stage(entry);
    return true;
  }
  private async stage(entry: NonNullable<EditFlight['pending']>) {
    try {
      const inserted = await this.storage.stage(entry);
      this.flight.restore(inserted ? entry : await this.storage.read(this.flight.room, this.flight.actor));
      if (!inserted) this.notice('Another tab has a pending edit. Please retry after synchronization.');
    } catch {
      this.fail();
    } finally {
      this.busy = false;
      this.pump();
    }
  }
  accept(receipt: Receipt) {
    if (this.flight.accept(receipt)) this.pump();
  }
  private pump() {
    if (!this.ready || this.busy || this.failed || !this.link) return;
    if (this.flight.canSettle) {
      clearTimeout(this.timer);
      this.timer = undefined;
      this.busy = true;
      void this.settle();
      return;
    }
    const command = this.flight.replay;
    if (!command || this.timer) return;
    try {
      this.link.send(command);
      this.timer = setTimeout(() => this.link?.reconnect(), 5000);
    } catch {
      this.link.reconnect();
    }
  }
  private async settle() {
    const command = this.flight.pending!.command;
    const status = this.flight.status;
    try {
      await this.storage.settle(this.flight.room, this.flight.actor, command.commandId);
      this.flight.restore(await this.storage.read(this.flight.room, this.flight.actor));
      if (this.flight.pending?.command.commandId === command.commandId) throw new Error('Unsettled edit');
      if (status !== 'saved') this.notice('Edit rejected. Review the current blueprint and retry your change.');
    } catch {
      this.fail();
    } finally {
      this.busy = false;
      this.pump();
    }
  }
  private fail() {
    this.failed = true;
    this.notice('Local edit storage is unavailable. Reload to recover pending edits before editing again.');
  }
}
