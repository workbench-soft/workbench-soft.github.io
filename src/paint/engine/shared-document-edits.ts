import type { DocumentV2Edit, DocumentV2EditKind } from '../collaboration/document-v2-editor-types';
import { sharedDocumentDiff } from './shared-document-diff.js';
import { rollbackSharedDocumentEdit } from './shared-document-rollback.js';
import type { HeldSharedDocumentEdit, SharedDocumentEditPorts } from './shared-document-edit-types';
import type { SharedSourceState } from './shared-source-capture';

// Hold the shared base before an interactive/async edit, then hand the complete
// result to durable staging before allowing another edit or a remote projection.
export function createSharedDocumentEdits<S extends SharedSourceState>(ports: SharedDocumentEditPorts<S>) {
  let held: HeldSharedDocumentEdit<S> | undefined,
    starting = false;
  const completed = new WeakSet<object>();
  function cancel() {
    if (!held || held.committing) return;
    const current = held;
    held = undefined;
    current.commands.cancel(current.ticket);
    ports.changed();
  }
  return {
    get pending() {
      return !!held;
    },
    get committing() {
      return held?.committing ?? false;
    },
    get starting() {
      return starting;
    },
    access(kind: DocumentV2EditKind) {
      if (!ports.active()) return { allowed: true, reason: null };
      return (
        ports.commands()?.access(kind) ?? {
          allowed: false,
          reason: 'This shared project does not support this action.',
        }
      );
    },
    begin(kind: DocumentV2EditKind) {
      if (!ports.active()) return true;
      if (held) return false;
      const commands = ports.commands();
      try {
        if (!commands) throw new Error('This shared project does not support this action.');
        starting = true;
        const before = ports.snapshot();
        held = { commands, ticket: commands.begin(kind), before, committing: false };
        return true;
      } catch (error) {
        ports.failed(error);
        return false;
      } finally {
        starting = false;
      }
    },
    finish(before: S, supplied?: DocumentV2Edit) {
      if (!held || held.committing) return false;
      const current = held;
      completed.add(before);
      current.committing = true;
      try {
        const edit = supplied ?? sharedDocumentDiff(current.before, ports.snapshot(), ports.cache);
        void current.commands
          .commit(current.ticket, edit)
          .catch(ports.failed)
          .finally(() => {
            if (held === current) held = undefined;
            ports.changed();
          });
      } catch (error) {
        held = undefined;
        rollbackSharedDocumentEdit(current, ports, error);
      }
      return true;
    },
    published(before: S) {
      return completed.has(before);
    },
    cancel,
    captureCancellation() {
      let captured = held;
      return () => {
        const current = captured;
        captured = undefined;
        if (current && held === current) cancel();
      };
    },
  };
}
