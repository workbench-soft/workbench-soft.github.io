import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes, encodeRoomBytes } from './room-bytes';
import { readDocumentV3, type CorrectionTarget } from './document-v3-read';
import { transactDocumentV3Correction } from './document-v3-correction-command';
import { prepareSharedCorrectionEdit } from './shared-correction-edit';
import { stageSharedCorrections } from './shared-correction-codec';
import type { LayerColorCorrection } from '../engine/color-correction-layer';
import type { RoomAssetInput } from './room-project-types';
import { admitRoomV3Draft, type RoomV3DraftIdentity } from './room-v3-draft';
import { readRoomV3State, type RoomV3State } from './room-v3-state';

export async function prepareRoomV3Correction(options: {
  identity: RoomV3DraftIdentity;
  state: RoomV3State;
  target: CorrectionTarget;
  correction: LayerColorCorrection | null;
  id: string;
  stage: (input: RoomAssetInput) => Promise<string>;
  assertCurrent: () => void;
}) {
  const { identity, assertCurrent } = options;
  assertCurrent();
  const state = readRoomV3State(options.state, {
    ...identity,
    epoch: options.state.epoch,
    revision: options.state.revision,
  });
  const target = structuredClone(options.target);
  const authority = { memberId: state.member.id, role: state.member.role, revision: state.revision };
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, decodeRoomBytes(state.update, limits.documentBytes));
    const before = readDocumentV3(doc);
    const request = { epoch: state.epoch, expectedRevision: state.revision, target };
    // Deny a viewer, locked layer or wrong generation before staging assets.
    prepareSharedCorrectionEdit(before.raster, authority, before.correction, { ...request, stack: null });
    const stack =
      options.correction === null
        ? null
        : await stageSharedCorrections(
            options.correction,
            before.raster.header,
            target.kind,
            async ({ ref, bytes }) => {
              const digest = await options.stage({ kind: 'rgba', width: ref.width, height: ref.height, bytes });
              if (digest !== ref.asset) throw new SharedRoomFailure('operation');
            },
            assertCurrent,
          );
    assertCurrent();
    const vector = Y.encodeStateVector(doc);
    const edit = transactDocumentV3Correction(doc, authority, { ...request, stack }, options.id, 'correction-draft');
    if (!edit.changed) return null;
    const update = Y.encodeStateAsUpdate(doc, vector);
    if (update.length > limits.updateBytes) throw new SharedRoomFailure('limit');
    const result = admitRoomV3Draft(
      {
        ...identity,
        version: 1,
        base: state.update,
        commit: {
          v: 1,
          type: 'commit',
          id: options.id,
          epoch: state.epoch,
          expectedRevision: state.revision,
          update: encodeRoomBytes(update),
        },
      },
      identity,
    );
    assertCurrent();
    return result;
  } finally {
    doc.destroy();
  }
}
