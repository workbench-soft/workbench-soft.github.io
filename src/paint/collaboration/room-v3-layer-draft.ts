import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes } from './room-bytes';
import { readDocumentV3 } from './document-v3-read';
import { admitV3LayerEdit } from './document-v3-layer-transition';
import { validateDocumentV3CorrectionTransition } from './document-v3-correction-transition';
import { readRoomV3DraftEnvelope, type RoomV3DraftEnvelope, type RoomV3DraftIdentity } from './room-v3-draft';
import { newCorrectionAssets } from './room-v3-asset-manifest';
import { readRoomV3State } from './room-v3-state';

export type RoomV3LayerDraft = RoomV3DraftEnvelope<3>;

export function admitRoomV3LayerDraft(raw: unknown, identity: RoomV3DraftIdentity) {
  const draft = readRoomV3DraftEnvelope(raw, identity, 3);
  const { epoch, expectedRevision, update } = draft.commit;
  const authority = { memberId: identity.memberId, role: 'editor' as const, revision: expectedRevision };
  const before = new Y.Doc(),
    after = new Y.Doc();
  try {
    const base = decodeRoomBytes(draft.base, limits.documentBytes);
    Y.applyUpdate(before, base);
    Y.applyUpdate(after, base);
    Y.applyUpdate(after, decodeRoomBytes(update, limits.updateBytes));
    const basis = readDocumentV3(before);
    const next = readDocumentV3(after);
    if (
      basis.raster.epoch !== epoch ||
      validateDocumentV3CorrectionTransition(before, after, authority, expectedRevision)
    )
      throw new SharedRoomFailure('operation');
    const changes = admitV3LayerEdit(basis, next, authority, expectedRevision);
    return { draft, assets: newCorrectionAssets(next.assets, basis.assets), changes, basis };
  } finally {
    before.destroy();
    after.destroy();
  }
}

// A later peer edit can replace the same field, so the values prove nothing.
// The saved document must contain every Yjs write of the exact delta.
export function requireLayerReceiptCheckpoint(
  raw: unknown,
  identity: RoomV3DraftIdentity,
  draft: RoomV3LayerDraft,
  revision: number,
) {
  const saved = readRoomV3State(raw, { ...identity, epoch: draft.commit.epoch, revision });
  const written = Y.decodeStateVector(
    Y.encodeStateVectorFromUpdate(
      Y.mergeUpdates([
        decodeRoomBytes(draft.base, limits.documentBytes),
        decodeRoomBytes(draft.commit.update, limits.updateBytes),
      ]),
    ),
  );
  const confirmed = Y.decodeStateVector(
    Y.encodeStateVectorFromUpdate(decodeRoomBytes(saved.update, limits.documentBytes)),
  );
  for (const [client, clock] of written)
    if ((confirmed.get(client) ?? 0) < clock) throw new SharedRoomFailure('operation');
}
