import type { DocumentV2Edit, DocumentV2EditorCommands, DocumentV2Ticket } from './document-v2-editor-types';
import { documentV2Limits, type DocumentV2Layer } from './document-v2-types';
import type { RoomV3Session } from './room-v3-session';

type Reservation = { ticket: DocumentV2Ticket; kind: 'add' | 'result' | 'delete'; epoch: number; revision: number };

// The editor applies the edit to its own surface first. The room answers with
// the confirmed document, and a refused edit brings the confirmed one back.
export function createV3DocumentEditorCommands(options: {
  session: () => RoomV3Session;
  capture: () => { epoch: number; revision: number } | null;
  layers: () => readonly DocumentV2Layer[];
  restore: () => Promise<void>;
}): DocumentV2EditorCommands {
  let held: Reservation | undefined;
  function requireSupported({ add, remove, results }: DocumentV2Edit) {
    if ((results?.length ?? 0) > 1) throw new Error('This action is not available in this shared project yet.');
    const layers = options.layers();
    if (layers.some((layer) => layer.locked && remove?.includes(layer.id)))
      throw new Error('Unlock the layer before deleting it.');
    if (layers.length + (add?.length ?? 0) > documentV2Limits.layerRecords)
      throw new Error('This shared project keeps too many deleted layers. Save a checkpoint, then try again.');
  }
  const access: DocumentV2EditorCommands['access'] = () => {
    const allowed = !held && !!options.capture();
    return { allowed, reason: allowed ? null : 'Wait for shared changes to finish saving before this action.' };
  };
  return {
    access,
    begin(kind) {
      const current = access(kind).allowed ? options.capture() : null;
      if (!current) throw new Error('Wait for shared changes to finish saving before this action.');
      const ticket = Object.freeze({ id: Symbol('shared-v3-document') });
      held = { ticket, kind, ...current };
      return ticket;
    },
    async commit(ticket, edit) {
      if (held?.ticket !== ticket) throw new Error('Shared result reservation has expired.');
      const { kind, epoch, revision } = held;
      try {
        requireSupported(edit);
        return await options.session().document({ epoch, revision, kind, edit });
      } catch (error) {
        await options.restore();
        throw error;
      } finally {
        if (held?.ticket === ticket) held = undefined;
      }
    },
    cancel(ticket) {
      if (held?.ticket === ticket) held = undefined;
    },
  };
}
