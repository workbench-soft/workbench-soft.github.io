import { SharedRoomFailure } from './room-api';
import { readDocumentV2 } from './document-v2-read';
import { readRoomDocument } from './room-load-version';
import type { DocumentV2Capability } from './document-v2-editor-types';
import type { PreparedRoom } from './room-project-types';
import type { RoomSession } from './room-session';

export function roomActiveDocument(prepared: PreparedRoom, session: RoomSession | null) {
  if (prepared.documentVersion !== 2 && prepared.record.documentVersion !== 2)
    return { header: readRoomDocument(prepared.doc, prepared.record).header };
  const snapshot = readDocumentV2(prepared.doc);
  const denied = () => {
    throw new SharedRoomFailure('access');
  };
  if (!prepared.ensureAssets || !prepared.readAsset) throw new SharedRoomFailure('operation');
  const capability: DocumentV2Capability = {
    memberId: session?.memberId ?? (() => prepared.record.member?.id ?? snapshot.layers[0].createdBy),
    checkpoint: session?.checkpoint ?? (() => null),
    trackDraft: session?.trackDraft,
    ensureAssets: prepared.ensureAssets,
    readAsset: prepared.readAsset,
    stageAsset: session && prepared.stageAsset ? prepared.stageAsset : denied,
    preserveRejected: session?.preserveRejected ?? denied,
  };
  return { header: snapshot.header, epoch: snapshot.epoch, capability };
}
