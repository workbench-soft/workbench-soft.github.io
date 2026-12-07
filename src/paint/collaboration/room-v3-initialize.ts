import * as Y from 'yjs';
import { SharedRoomFailure } from './room-api';
import { readDocumentV3 } from './document-v3-read';
import { bindInitialV3Author } from './room-v3-initial-document';
import { roomKeys, roomObject } from './room-load-values';
import { encodeRoomBytes } from './room-bytes';
import { roomAssetIdentity } from './room-asset-identity';
import { membershipStorage, type V3MembershipContext } from './room-v3-membership-context';
import type { V3Membership } from './room-v3-membership-types';

async function uploadInitialAssets(context: V3MembershipContext, record: V3Membership) {
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, record.initialization!.document);
    const { assets } = readDocumentV3(doc);
    for (const [digest, ref] of assets) {
      context.assertActive();
      const asset = await membershipStorage(() => context.storage.asset(record.id, digest));
      if (
        !asset ||
        asset.roomId !== record.id ||
        asset.digest !== digest ||
        asset.kind !== ref.kind ||
        asset.width !== ref.width ||
        asset.height !== ref.height ||
        asset.bytes.length !== ref.width * ref.height * (ref.kind === 'rgba' ? 4 : 1) ||
        (await roomAssetIdentity(asset.bytes, ref, 2)).digest !== digest
      )
        throw new SharedRoomFailure('storage');
      context.assertActive();
      await context.api.asset(record, digest, { ...ref, documentVersion: 2 }, asset.bytes);
    }
  } finally {
    doc.destroy();
  }
}

export async function initializeV3Membership(context: V3MembershipContext, record: V3Membership) {
  if (record.member?.role !== 'owner' || !record.initialization) throw new SharedRoomFailure('access');
  const initialization = record.initialization;
  const author = record.member.id;
  // An initialized response is safe only if this exact owner-bound request was already persisted.
  if (record.initialized && initialization.author !== author) throw new SharedRoomFailure('conflict');
  const document = bindInitialV3Author(initialization.document, initialization.author, author);
  const bound = { ...record, initialization: { ...initialization, document, author }, updatedAt: Date.now() };
  context.assertActive();
  await membershipStorage(() => context.storage.save(bound));
  if (!bound.initialized) await uploadInitialAssets(context, bound);
  context.assertActive();
  const ack = roomObject(
    await context.api.room(bound, '/initialize', 'POST', {
      v: 1,
      id: initialization.id,
      epoch: bound.epoch,
      update: encodeRoomBytes(document),
    }),
  );
  roomKeys(ack, ['v', 'type', 'id', 'epoch', 'revision', 'durable']);
  if (
    ack.v !== 1 ||
    ack.type !== 'ack' ||
    ack.id !== initialization.id ||
    ack.epoch !== bound.epoch ||
    ack.revision !== 1 ||
    ack.durable !== true
  )
    throw new SharedRoomFailure('operation');
  // Keep the identity even if opening the editor subsequently fails.
  // Retain the source and staged assets until the editor has saved a canonical checkpoint.
  const ready = { ...bound, initialized: true, revision: Math.max(1, bound.revision), updatedAt: Date.now() };
  await membershipStorage(() => context.storage.save(ready));
  context.assertActive();
  return ready;
}
