import { SharedRoomFailure, type RoomCredential } from './room-api';
import { admitV3Checkpoint, requireCheckpointReceipt } from './room-v3-checkpoint-draft';
import { roomKeys, roomObject, serverMember } from './room-load-values';
import type { RoomV3DraftIdentity } from './room-v3-draft';
import type { createRoomV3Api } from './room-v3-api';
import type { openRoomV3Journal } from './room-v3-journal';
import type { DocumentV2AssetRef } from './document-v2-types';

// The current server epoch is checked before upload. After an ambiguous
// response, retry the same receipt ID even if the epoch has advanced.
export async function submitV3Checkpoint(options: {
  identity: RoomV3DraftIdentity;
  credential: RoomCredential;
  api: ReturnType<typeof createRoomV3Api>;
  journal: Awaited<ReturnType<typeof openRoomV3Journal>>;
  uploadAssets: (snapshot: { assets: Map<string, DocumentV2AssetRef> }, signal?: AbortSignal) => Promise<void>;
  signal?: AbortSignal;
}) {
  const { identity, credential, api, journal, signal } = options;
  signal?.throwIfAborted();
  if (identity.origin !== api.origin || identity.room !== credential.room) throw new SharedRoomFailure('access');
  const pending = await journal.readGeneration();
  if (!pending) return null;
  if (pending.receipt) return pending.receipt;
  const { draft, assets } = admitV3Checkpoint(pending.draft, identity);
  const info = roomObject(await api.room(credential, '/session'));
  roomKeys(info, ['v', 'room', 'name', 'member', 'initialized', 'revision', 'documentVersion', 'epoch']);
  const member = serverMember(info.member);
  if (
    info.v !== 1 ||
    info.documentVersion !== 3 ||
    info.room !== identity.room ||
    member.id !== identity.memberId ||
    member.role === 'viewer' ||
    (draft.request.reason === 'checkpoint' && member.role !== 'owner')
  )
    throw new SharedRoomFailure('access');
  if (
    info.initialized !== true ||
    !Number.isSafeInteger(info.epoch) ||
    (info.epoch as number) < draft.request.expectedEpoch ||
    !Number.isSafeInteger(info.revision) ||
    (info.revision as number) < draft.request.expectedRevision
  )
    throw new SharedRoomFailure('generation');
  signal?.throwIfAborted();
  if (info.epoch === draft.request.expectedEpoch && info.revision === draft.request.expectedRevision)
    await options.uploadAssets({ assets }, signal);
  signal?.throwIfAborted();
  const value = roomObject(await api.room(credential, '/generations', 'POST', draft.request));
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
