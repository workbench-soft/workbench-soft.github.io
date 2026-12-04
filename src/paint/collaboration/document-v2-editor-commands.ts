import { commandRole } from './editor-command-role';
import {
  createDocumentV2Reservation,
  type DocumentV2CommandOptions,
  type DocumentV2Reservation,
} from './document-v2-editor-reservation';
import { commitDocumentV2Result } from './document-v2-editor-result';
import type { DocumentV2EditorCommands, DocumentV2Ticket } from './document-v2-editor-types';

export function createDocumentV2EditorCommands(options: DocumentV2CommandOptions) {
  let reservation: DocumentV2Reservation | undefined,
    closing = false;
  let pending: Promise<boolean> | undefined;
  const access: DocumentV2EditorCommands['access'] = (kind) => {
    const allowed =
      !closing &&
      !reservation &&
      !options.blocked() &&
      !options.busy() &&
      commandRole(options.role) !== 'viewer' &&
      (kind === 'add' || !!options.capability.checkpoint());
    return { allowed, reason: allowed ? null : 'Wait for shared changes to finish saving before this action.' };
  };
  const cancel = (ticket: DocumentV2Ticket) => {
    if (reservation?.ticket !== ticket || reservation.committing) return;
    reservation.finish();
    reservation = undefined;
    options.changed();
  };
  const commands: DocumentV2EditorCommands = {
    access,
    begin(kind) {
      if (!['add', 'result', 'delete'].includes(kind) || !access(kind).allowed)
        throw new Error('Shared action is unavailable.');
      reservation = createDocumentV2Reservation(options, kind);
      options.changed();
      return reservation.ticket;
    },
    commit(ticket, input) {
      const held = reservation;
      if (!held || held.ticket !== ticket || held.committing)
        return Promise.reject(new Error('Shared result reservation has expired.'));
      held.committing = true;
      pending = commitDocumentV2Result(options, held, input)
        .catch((error) => {
          options.failed(error);
          throw error;
        })
        .finally(() => {
          held.finish();
          if (reservation === held) reservation = undefined;
          pending = undefined;
          options.changed();
        });
      return pending;
    },
    cancel,
  };
  return {
    commands,
    pending: () => !!reservation,
    async dispose() {
      closing = true;
      if (reservation && !reservation.committing) cancel(reservation.ticket);
      await pending;
    },
  };
}
