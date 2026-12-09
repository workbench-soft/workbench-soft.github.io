import * as Y from 'yjs';
import { SharedRoomFailure } from './room-api';
import { encodeRoomBytes } from './room-bytes';
import { initializeDocumentV3Corrections } from './document-v3-correction-command';
import { captureRoomSourceV2 } from './room-project-source-v2';
import { createLayerId } from './layer-metadata';
import { admitV3Checkpoint, type V3CheckpointDraft } from './room-v3-checkpoint-draft';
import type { RoomV3DraftIdentity } from './room-v3-draft';
import type { RoomV3State } from './room-v3-state';
import type { RoomAssetInput } from './room-project-types';
import type { ShareSource } from './share-source-types';

export async function prepareV3Resize(options: {
  identity: RoomV3DraftIdentity;
  state: RoomV3State;
  id: string;
  source: ShareSource;
  stage: (input: RoomAssetInput) => Promise<string>;
  assertCurrent: () => void;
}): Promise<V3CheckpointDraft> {
  const { state, identity, assertCurrent } = options;
  assertCurrent();
  const { document, assets } = await captureRoomSourceV2(options.source, identity.room, identity.memberId, {
    epoch: state.epoch + 1,
    identify: () => ({ id: createLayerId(), order: 0, createdBy: identity.memberId }),
  });
  const candidate = new Y.Doc();
  try {
    Y.applyUpdate(candidate, document);
    initializeDocumentV3Corrections(candidate);
    const draft: V3CheckpointDraft = {
      ...identity,
      version: 1,
      base: state.update,
      request: {
        v: 1,
        id: options.id,
        expectedEpoch: state.epoch,
        expectedRevision: state.revision,
        reason: 'resize',
        retainPrevious: true,
        update: encodeRoomBytes(Y.encodeStateAsUpdate(candidate)),
      },
    };
    const admitted = admitV3Checkpoint(draft, identity);
    for (const asset of assets.values()) {
      assertCurrent();
      const { width, height, bytes } = asset;
      if ((await options.stage({ kind: 'rgba', width, height, bytes })) !== asset.digest)
        throw new SharedRoomFailure('operation');
    }
    assertCurrent();
    return admitted.draft;
  } finally {
    candidate.destroy();
  }
}
