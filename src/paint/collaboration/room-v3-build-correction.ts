import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { encodeRoomBytes } from './room-bytes';
import type { CorrectionTarget } from './document-v3-read';
import { transactDocumentV3Correction } from './document-v3-correction-command';
import type { SharedCorrectionStack } from './shared-correction-stack';
import { admitRoomV3Draft, type RoomV3DraftIdentity } from './room-v3-draft';
import type { RoomV3State } from './room-v3-state';

export function buildRoomV3CorrectionDraft(
  doc: Y.Doc,
  state: RoomV3State,
  identity: RoomV3DraftIdentity,
  target: CorrectionTarget,
  stack: SharedCorrectionStack | null,
  id: string,
) {
  const vector = Y.encodeStateVector(doc);
  const edit = transactDocumentV3Correction(
    doc,
    { memberId: state.member.id, role: state.member.role, revision: state.revision },
    { epoch: state.epoch, expectedRevision: state.revision, target, stack },
    id,
    'correction-draft',
  );
  if (!edit.changed) return null;
  const update = Y.encodeStateAsUpdate(doc, vector);
  if (update.length > limits.updateBytes) throw new SharedRoomFailure('limit');
  return admitRoomV3Draft(
    {
      ...identity,
      version: 1,
      base: state.update,
      commit: {
        v: 1,
        type: 'commit',
        id,
        epoch: state.epoch,
        expectedRevision: state.revision,
        update: encodeRoomBytes(update),
      },
    },
    identity,
  );
}
