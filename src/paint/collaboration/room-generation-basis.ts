import { getPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { SharedRoomFailure } from './room-api';
import { readDocumentV2 } from './document-v2-read';
import type { ActiveRoom } from './room-active';
import type { SharedEditorPort } from './editor-port';
import type { ShareSourcePort } from './share-source-types';

export function roomGenerationBasis(target: Document, active: ActiveRoom | null) {
  const editor = getPaintPort(target, 'collaboration-editor') as SharedEditorPort | undefined;
  const source = getPaintPort(target, 'sharing-source') as ShareSourcePort | undefined;
  const checkpoint = active?.session?.checkpoint();
  const status = active?.session?.statusSource.getSnapshot();
  if (
    !active ||
    !checkpoint ||
    !status?.durable ||
    !status.localReady ||
    !editor ||
    editor.busy() ||
    !source?.captureCurrent ||
    !source.hold ||
    !active.prepared.stageAsset
  )
    throw new SharedRoomFailure('changed');
  const record = active.record;
  if (active.session!.role() === 'viewer') throw new SharedRoomFailure('access');
  if (
    record.documentVersion !== 2 ||
    record.pendingGeneration ||
    record.epoch !== checkpoint.epoch ||
    record.revision !== checkpoint.revision
  )
    throw new SharedRoomFailure('generation');
  return { active, record, source, checkpoint, previous: readDocumentV2(active.prepared.doc) };
}
export type RoomGenerationBasis = ReturnType<typeof roomGenerationBasis>;
