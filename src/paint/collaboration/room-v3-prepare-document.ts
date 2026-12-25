import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes } from './room-bytes';
import type { DocumentV2Edit, DocumentV2EditKind } from './document-v2-editor-types';
import { stageDocumentV2Edit } from './document-v2-stage-edit';
import { documentV3CorrectionRoot, readDocumentV3 } from './document-v3-read';
import { requireLayerWriter } from './document-v3-layer-fields';
import { buildRoomV3LayerDraft } from './room-v3-prepare-layer';
import type { RoomAssetInput } from './room-project-types';
import type { RoomV3DraftIdentity } from './room-v3-draft';
import type { RoomV3State } from './room-v3-state';
import { stageSharedCorrections } from './shared-correction-codec';

export type V3DocumentInput = { epoch: number; revision: number; kind: DocumentV2EditKind; edit: DocumentV2Edit };

// Reuses the V2 staging: pixels go to the local asset store first, and the
// draft holds only their digests. The upload runs right before the commit.
export async function prepareRoomV3Document(options: {
  identity: RoomV3DraftIdentity;
  state: RoomV3State;
  input: V3DocumentInput;
  id: string;
  stage: (input: RoomAssetInput) => Promise<string>;
  assertCurrent: () => void;
}) {
  const { state, input, id, stage, assertCurrent } = options;
  assertCurrent();
  const writer = { memberId: state.member.id, role: state.member.role, revision: state.revision };
  requireLayerWriter(writer, input.revision);
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, decodeRoomBytes(state.update, limits.documentBytes));
    const { raster } = readDocumentV3(doc);
    const { add = [], ...edit } = input.edit;
    const layers = add.map(({ correction: _correction, ...layer }) => layer);
    const staging = { kind: input.kind, author: writer.memberId, revision: input.revision, stage, resultId: id };
    const prepared = await stageDocumentV2Edit({ ...edit, add: layers }, raster, staging);
    if (!prepared.changed) return null;
    const corrections = new Map<string, unknown>();
    for (const { id: layerId, correction } of add) {
      if (!correction) continue;
      const stack = await stageSharedCorrections(
        correction,
        raster.header,
        'layer',
        async ({ ref, bytes }) => {
          const digest = await stage({ kind: 'rgba', width: ref.width, height: ref.height, bytes });
          if (digest !== ref.asset) throw new SharedRoomFailure('operation');
        },
        assertCurrent,
      );
      corrections.set('layer:' + layerId, { id, author: writer.memberId, stack });
    }
    return buildRoomV3LayerDraft(options, (target) => {
      prepared.apply(target);
      const root = target.getMap(documentV3CorrectionRoot);
      for (const [key, entry] of corrections) root.set(key, entry);
    });
  } finally {
    doc.destroy();
  }
}
