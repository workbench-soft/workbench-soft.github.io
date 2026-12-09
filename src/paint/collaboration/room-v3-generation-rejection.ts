import { documentV2Limits } from './document-v2-types';
import { SharedRoomFailure } from './room-api';
import { roomKeys, roomObject } from './room-load-values';
import type { V3CheckpointDraft } from './room-v3-checkpoint-draft';

export type V3GenerationRejection = {
  v: 1;
  type: 'generation-rejected';
  id: string;
  expectedEpoch: number;
  expectedRevision: number;
  epoch: number;
  revision: number;
};

export function requireV3GenerationRejection(draft: V3CheckpointDraft, raw: unknown): V3GenerationRejection {
  const value = roomObject(raw);
  roomKeys(value, ['v', 'type', 'id', 'expectedEpoch', 'expectedRevision', 'epoch', 'revision']);
  const request = draft.request;
  if (
    value.v !== 1 ||
    value.type !== 'generation-rejected' ||
    value.id !== request.id ||
    value.expectedEpoch !== request.expectedEpoch ||
    value.expectedRevision !== request.expectedRevision ||
    !Number.isSafeInteger(value.epoch) ||
    (value.epoch as number) < request.expectedEpoch ||
    (value.epoch as number) - request.expectedEpoch > documentV2Limits.generationReceipts ||
    !Number.isSafeInteger(value.revision) ||
    (value.revision as number) <= request.expectedRevision
  )
    throw new SharedRoomFailure('conflict');
  return value as V3GenerationRejection;
}
