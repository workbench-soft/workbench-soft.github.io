import { SharedRoomFailure, type RoomCredential } from './room-api';
import type { createRoomV3Api } from './room-v3-api';
import type { RoomV3DraftIdentity } from './room-v3-draft';
import { admitRoomV3Command } from './room-v3-command-draft';
import { roomKeys, roomObject } from './room-load-values';
import type { openRoomV3Journal } from './room-v3-journal';
import type { DocumentV2AssetRef } from './document-v2-types';

type Journal = Awaited<ReturnType<typeof openRoomV3Journal>>;

// An ambiguous failure leaves the original request in IndexedDB. Retrying
// sends exactly the same ID, preconditions and bytes; it never rebases.
export async function sendRoomV3Correction(options: {
  identity: RoomV3DraftIdentity;
  credential: RoomCredential;
  api: ReturnType<typeof createRoomV3Api>;
  journal: Journal;
  uploadAssets: (snapshot: { assets: Map<string, DocumentV2AssetRef> }, signal?: AbortSignal) => Promise<void>;
  signal?: AbortSignal;
}) {
  const { identity, credential, api, journal, signal } = options;
  signal?.throwIfAborted();
  if (identity.origin !== api.origin || identity.room !== credential.room) throw new SharedRoomFailure('access');
  const pending = await journal.read();
  if (!pending) return null;
  if (pending.rejected && !pending.receipt) throw new SharedRoomFailure('conflict', 409);
  const { draft, assets } = admitRoomV3Command(pending.draft, identity).value;
  signal?.throwIfAborted();
  await options.uploadAssets({ assets }, signal);
  signal?.throwIfAborted();
  const raw = await api.room(credential, '/commits', 'POST', draft.commit).catch((error: unknown) => {
    if (error instanceof SharedRoomFailure && error.status === 409) throw new SharedRoomFailure('conflict', 409);
    throw error;
  });
  const value = roomObject(raw);
  roomKeys(value, ['v', 'type', 'id', 'epoch', 'revision', 'durable']);
  if (
    value.v !== 1 ||
    value.type !== 'ack' ||
    value.durable !== true ||
    value.id !== draft.commit.id ||
    value.epoch !== draft.commit.epoch ||
    value.revision !== draft.commit.expectedRevision + 1
  )
    throw new SharedRoomFailure('operation');
  const receipt = { id: draft.commit.id, epoch: draft.commit.epoch, revision: value.revision as number };
  // Persist the receipt even if the caller leaves while the server commits.
  await journal.acknowledge(receipt);
  signal?.throwIfAborted();
  return receipt;
}
