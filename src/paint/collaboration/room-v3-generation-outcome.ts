import { SharedRoomFailure, type RoomCredential } from './room-api';
import { requireCheckpointReceipt, type V3CheckpointDraft } from './room-v3-checkpoint-draft';
import { requireV3GenerationRejection } from './room-v3-generation-rejection';
import { roomKeys, roomObject } from './room-load-values';
import type { createRoomV3Api } from './room-v3-api';
import type { openRoomV3Journal } from './room-v3-journal';

export async function submitGenerationOutcome(options: {
  api: ReturnType<typeof createRoomV3Api>;
  credential: RoomCredential;
  draft: V3CheckpointDraft;
  journal: Awaited<ReturnType<typeof openRoomV3Journal>>;
  signal?: AbortSignal;
}) {
  const { api, credential, draft, journal, signal } = options;
  let raw: unknown;
  try {
    raw = await api.room(credential, '/generations', 'POST', draft.request);
  } catch (error) {
    if (!(error instanceof SharedRoomFailure && error.status === 409)) throw error;
    signal?.throwIfAborted();
    // Older services, evicted receipts, access changes and unclassified
    // conflicts must leave the request uncertain and replayable.
    raw = await api.room(credential, '/generations/outcome', 'POST', draft.request).catch(() => {
      throw error;
    });
    const value = roomObject(raw);
    if (value.type === 'generation-rejected') {
      await journal.markGenerationRejected(draft, requireV3GenerationRejection(draft, value));
      throw new SharedRoomFailure('generation', 409);
    }
  }
  const value = roomObject(raw);
  roomKeys(value, ['v', 'type', 'id', 'epoch', 'revision', 'durable']);
  if (
    value.v !== 1 ||
    value.type !== 'ack' ||
    value.durable !== true ||
    typeof value.id !== 'string' ||
    !Number.isSafeInteger(value.epoch) ||
    !Number.isSafeInteger(value.revision)
  )
    throw new SharedRoomFailure('operation');
  const receipt = { id: value.id, epoch: value.epoch as number, revision: value.revision as number };
  requireCheckpointReceipt(draft, receipt);
  await journal.acknowledgeGeneration(receipt);
  signal?.throwIfAborted();
  return receipt;
}
