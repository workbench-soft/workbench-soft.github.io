import {
  CONCURRENT_PLACEMENT_CAPABILITY,
  EDIT_PROTOCOL,
  parseEditEnvelope,
  type EditAck,
  type EditReject,
} from '../shared/machine-edit-envelope.ts';
import { pendingEdit, matchesResult, recoveryAction } from './outbox-recovery.ts';
import type { PendingEdit } from './outbox-record.ts';
import type { SnapshotRevision } from './revision-sync.ts';
import { editCapability } from './edit-capability.ts';

export type Receipt = EditAck | EditReject;
export type Revision = SnapshotRevision;
export type FlightStatus = 'idle' | 'pending' | 'hold' | 'conflict' | 'rejected' | 'saved';

export class EditFlight {
  pending?: PendingEdit;
  receipt?: Receipt;
  revision?: Revision;

  constructor(
    readonly room: string,
    readonly actor: string,
  ) {}

  restore(entry?: PendingEdit) {
    if (entry && (entry.room !== this.room || entry.participantId !== this.actor)) {
      throw new Error('Outbox identity mismatch');
    }
    this.pending = entry;
    this.receipt = undefined;
  }

  create(edit: object, commandId: string): PendingEdit | undefined {
    if (this.pending || this.revision?.editProtocol !== EDIT_PROTOCOL) return;
    const capability = editCapability(edit);
    if (capability && !this.revision.editCapabilities?.includes(capability)) return;
    const concurrent =
      't' in edit && edit.t === 'put' && this.revision.editCapabilities?.includes(CONCURRENT_PLACEMENT_CAPABILITY);
    const command = parseEditEnvelope({
      t: 'edit-command',
      v: EDIT_PROTOCOL,
      commandId,
      expectedRev: this.revision.rev,
      edit,
      ...(concurrent ? { allowConcurrentPlacement: true } : {}),
    });
    if (command) return pendingEdit(this.room, this.actor, command);
  }

  accept(receipt: Receipt): boolean {
    if (!this.pending || !matchesResult(this.pending, receipt)) return false;
    if (this.receipt) return false;
    this.receipt = receipt;
    return true;
  }

  get replay() {
    if (!this.pending || this.receipt || !this.revision) return;
    const { rev, editProtocol, editCapabilities } = this.revision;
    if (recoveryAction(this.pending, rev, editProtocol, editCapabilities) === 'retry-original')
      return this.pending.command;
  }

  get canSettle() {
    return !!this.receipt && this.revision?.editProtocol === EDIT_PROTOCOL && this.revision.rev >= this.receipt.rev;
  }

  get status(): FlightStatus {
    if (!this.pending) return 'idle';
    if (this.canSettle && this.receipt) {
      if (this.receipt.t === 'edit-ack') return 'saved';
      return this.receipt.reason === 'conflict' ? 'conflict' : 'rejected';
    }
    return this.replay || this.receipt ? 'pending' : 'hold';
  }
}
