import * as Y from 'yjs';
import { commandRole } from './editor-command-role';
import { readDocumentV2, type DocumentV2Snapshot } from './document-v2-read';
import { validateDocumentV2Transition } from './document-v2-transition';
import { stageDocumentV2Edit } from './document-v2-stage-edit';
import type { DocumentV2Edit } from './document-v2-editor-types';
import type { DocumentV2CommandOptions, DocumentV2Reservation } from './document-v2-editor-reservation';

const same = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((byte, index) => byte === b[index]);

export async function commitDocumentV2Result(
  options: DocumentV2CommandOptions,
  held: DocumentV2Reservation,
  input: DocumentV2Edit,
) {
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
      options.failed(new Error('The shared document changed. The completed result was saved as a recovered copy.'));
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
}
