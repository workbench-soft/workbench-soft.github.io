import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes, encodeRoomBytes } from './room-bytes';
import { readDocumentV3 } from './document-v3-read';
import { documentV2Roots, type DocumentV2Patch } from './document-v2-types';
import { validateDocumentV2Operation } from './document-v2-schema';
import { admitV3RasterAppend, requireV3RasterTarget } from './document-v3-raster-append';
import { readRoomV3State, type RoomV3State } from './room-v3-state';
import { roomV3DraftKey, type RoomV3DraftIdentity } from './room-v3-draft';
import { validateDocumentV3CorrectionTransition } from './document-v3-correction-transition';
import type { RoomV3RasterDraft } from './room-v3-raster-draft';

export type V3RasterInput = {
  epoch: number;
  revision: number;
  layerId: string;
  patch: DocumentV2Patch['patch'];
};

// Prepare an exact guarded commit from the admitted raw raster, not the
// corrected display. This never publishes pixels or mutates the live document.
export function prepareRoomV3Raster(options: {
  identity: RoomV3DraftIdentity;
  state: RoomV3State;
  input: V3RasterInput;
  id: string;
  assertCurrent: () => void;
}): RoomV3RasterDraft {
  const { identity, input, assertCurrent, id } = options;
  assertCurrent();
  roomV3DraftKey(identity);
  const state = readRoomV3State(options.state, { ...identity, epoch: input.epoch, revision: input.revision });
  if (state.revision !== input.revision) throw new SharedRoomFailure('conflict');
  const authority = { memberId: state.member.id, role: state.member.role, revision: state.revision };
  const base = decodeRoomBytes(state.update, limits.documentBytes);
  const before = new Y.Doc(),
    candidate = new Y.Doc();
  try {
    Y.applyUpdate(before, base);
    Y.applyUpdate(candidate, base);
    const previous = readDocumentV3(before);
    if (previous.raster.epoch !== input.epoch) throw new SharedRoomFailure('generation');
    requireV3RasterTarget(previous.raster, input.layerId, authority);
    const operation = validateDocumentV2Operation(
      { id, author: identity.memberId, epoch: input.epoch, layerId: input.layerId, kind: 'patch', patch: input.patch },
      previous.raster.header,
      previous.raster.epoch,
    );
    if (operation.kind !== 'patch') throw new SharedRoomFailure('operation');
    const vector = Y.encodeStateVector(candidate);
    candidate.getArray(documentV2Roots.raster).push([structuredClone(operation)]);
    const next = readDocumentV3(candidate);
    admitV3RasterAppend(previous.raster, next.raster, authority, input.revision, id);
    if (validateDocumentV3CorrectionTransition(before, candidate, authority, input.revision))
      throw new SharedRoomFailure('operation');
    const update = Y.encodeStateAsUpdate(candidate, vector);
    if (update.length > limits.updateBytes) throw new SharedRoomFailure('limit');
    assertCurrent();
    return {
      origin: identity.origin,
      room: identity.room,
      memberId: identity.memberId,
      version: 2,
      base: state.update,
      commit: {
        v: 1 as const,
        type: 'commit' as const,
        id,
        epoch: input.epoch,
        expectedRevision: input.revision,
        update: encodeRoomBytes(update),
      },
    };
  } finally {
    before.destroy();
    candidate.destroy();
  }
}
