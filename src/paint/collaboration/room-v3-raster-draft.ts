import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes } from './room-bytes';
import { readDocumentV3 } from './document-v3-read';
import { admitV3RasterAppend } from './document-v3-raster-append';
import { validateDocumentV3CorrectionTransition } from './document-v3-correction-transition';
import { readRoomV3DraftEnvelope, type RoomV3DraftEnvelope, type RoomV3DraftIdentity } from './room-v3-draft';
import { newCorrectionAssets } from './room-v3-asset-manifest';
import type { DocumentV2Patch } from './document-v2-types';
import { sameDocumentV2Operation } from './document-v2-operation-equality';
import { readRoomV3State } from './room-v3-state';

export type RoomV3RasterDraft = RoomV3DraftEnvelope<2>;

export function admitRoomV3RasterDraft(raw: unknown, identity: RoomV3DraftIdentity) {
  const draft = readRoomV3DraftEnvelope(raw, identity, 2);
  const { epoch, expectedRevision, id, update } = draft.commit;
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
    const operation = admitV3RasterAppend(basis.raster, next.raster, authority, expectedRevision, id);
    const assets = newCorrectionAssets(next.assets, basis.assets);
    if (assets.size) throw new SharedRoomFailure('operation');
    return { draft, assets, operation, basis };
  } finally {
    before.destroy();
    after.destroy();
  }
}

// A revision number alone is not proof that the appended pixels were saved.
// The canonical checkpoint must retain the exact immutable operation.
export function requireRasterReceiptCheckpoint(
  raw: unknown,
  identity: RoomV3DraftIdentity,
  operation: DocumentV2Patch,
  revision: number,
) {
  const saved = readRoomV3State(raw, { ...identity, epoch: operation.epoch, revision });
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, decodeRoomBytes(saved.update, limits.documentBytes));
    const snapshot = readDocumentV3(doc);
    const confirmed = snapshot.raster.operations.find((item) => item.id === operation.id);
    if (snapshot.raster.epoch !== operation.epoch || !confirmed || !sameDocumentV2Operation(confirmed, operation))
      throw new SharedRoomFailure('operation');
  } finally {
    doc.destroy();
  }
}
