import * as Y from 'yjs';
import { commandRole } from './editor-command-role';
import { readDocumentV2 } from './document-v2-read';
import { validateDocumentV2Transition } from './document-v2-transition';
import { stageDocumentV2Edit } from './document-v2-stage-edit';
import type { DocumentV2History } from './document-v2-history';
import type {
  DocumentV2Capability,
  DocumentV2EditorCommands,
  DocumentV2EditKind,
  DocumentV2Ticket,
} from './document-v2-editor-types';
import type { SharedRole } from './editor-port';
import type { DocumentV2Snapshot } from './document-v2-read';

const same = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((byte, index) => byte === b[index]);
type Reservation = {
  ticket: DocumentV2Ticket;
  kind: DocumentV2EditKind;
  bytes: Uint8Array;
  base: DocumentV2Snapshot;
  author: string;
  revision: number | null;
  finish: () => void;
  committing: boolean;
};

export function createDocumentV2EditorCommands(options: {
  doc: Y.Doc;
  history: DocumentV2History;
  capability: DocumentV2Capability;
  role: () => SharedRole;
  busy: () => boolean;
  blocked: () => boolean;
  changed: () => void;
  failed: (error: unknown) => void;
  recover: (snapshot: DocumentV2Snapshot) => Promise<void>;
}) {
  let reservation: Reservation | undefined,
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
      const base = readDocumentV2(options.doc),
        checkpoint = options.capability.checkpoint();
      if (kind !== 'add' && checkpoint?.epoch !== base.epoch) throw new Error('Shared generation is not confirmed.');
      const ticket = Object.freeze({ id: Symbol('shared-result') });
      reservation = {
        ticket,
        kind,
        base,
        bytes: Y.encodeStateAsUpdate(options.doc),
        author: options.capability.memberId(),
        revision: checkpoint?.revision ?? null,
        finish: options.capability.trackDraft?.() ?? (() => {}),
        committing: false,
      };
      options.changed();
      return ticket;
    },
    commit(ticket, input) {
      const held = reservation;
      if (!held || held.ticket !== ticket || held.committing)
        return Promise.reject(new Error('Shared result reservation has expired.'));
      held.committing = true;
      pending = (async () => {
        const edit = structuredClone(input);
        const prepared = await stageDocumentV2Edit(edit, held.base, {
          kind: held.kind,
          author: held.author,
          revision: held.revision,
          stage: options.capability.stageAsset,
        });
        if (!prepared.changed) return false;
        const candidate = new Y.Doc();
        try {
          Y.applyUpdate(candidate, held.bytes);
          const vector = Y.encodeStateVector(candidate);
          candidate.transact(() => prepared.apply(candidate));
          const recovered = readDocumentV2(candidate);
          const conditions = {
            epoch: held.base.epoch,
            ...(held.kind !== 'add' ? { expectedRevision: held.revision! } : {}),
          };
          const preserve = async () => {
            await options.capability.preserveRejected({
              document: Y.encodeStateAsUpdate(candidate),
              update: Y.encodeStateAsUpdate(candidate, vector),
              conditions,
            });
            options.failed(
              new Error('The shared document changed. The completed result was saved as a recovered copy.'),
            );
            await options.recover(recovered);
            return false;
          };
          if (commandRole(options.role) === 'viewer' || options.blocked()) return preserve();
          let current: DocumentV2Snapshot;
          try {
            current = readDocumentV2(options.doc);
          } catch {
            return preserve();
          }
          const checkpoint = options.capability.checkpoint();
          if (
            current.epoch !== held.base.epoch ||
            (held.kind !== 'add' &&
              (checkpoint?.revision !== held.revision || !same(held.bytes, Y.encodeStateAsUpdate(options.doc))))
          ) {
            return preserve();
          }
          const check = new Y.Doc();
          try {
            Y.applyUpdate(check, Y.encodeStateAsUpdate(options.doc));
            prepared.apply(check);
            validateDocumentV2Transition(current, readDocumentV2(check));
          } catch {
            // An independent add can lose a capacity race while its assets are
            // staged. Its valid completed copy still deserves export recovery.
            return preserve();
          } finally {
            check.destroy();
          }
          options.history.transact(() => prepared.apply(options.doc), conditions);
          return true;
        } finally {
          candidate.destroy();
        }
      })()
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
