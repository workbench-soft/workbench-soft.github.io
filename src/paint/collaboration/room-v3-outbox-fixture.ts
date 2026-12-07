import 'fake-indexeddb/auto';
import * as Y from 'yjs';
import { vi } from 'vitest';
import { serviceOrigin, limits } from '../../../apps/paint/src/protocol';
import { roomV3Fixture, credential, member } from './room-v3-fixture';
import { v2Layer, v2Id } from './document-v2-fixture';
import { prepareRoomV3Correction } from './room-v3-prepare-correction';
import { openRoomV3Journal } from './room-v3-journal';
import { createRoomV3Api } from './room-v3-api';
import { decodeRoomBytes } from './room-bytes';
import { roomAssetIdentity } from './room-asset-identity';
import type { RoomAssetInput } from './room-project-types';

export async function outboxFixture() {
  const f = await roomV3Fixture();
  const identity = { origin: serviceOrigin, room: credential.room, memberId: member.id };
  const name = 'paint:outbox:test:' + crypto.randomUUID();
  const stage = vi.fn(async (input: RoomAssetInput) => {
    const bytes = new Uint8Array(input.bytes);
    const { digest } = await roomAssetIdentity(bytes, input, 2);
    f.assets.set(digest, bytes);
    return digest;
  });
  const options = {
    identity,
    state: f.state(1),
    target: { kind: 'layer' as const, layerId: v2Layer },
    correction: f.local,
    id: v2Id(98),
    stage,
    assertCurrent: () => {},
  };
  const requests: string[] = [];
  const receipts = new Map<string, { body: string; ack: unknown }>();
  let revision = 1;
  let loseResponse = false;
  let badReceipt = false;
  const fetch = vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
    const body = String(init?.body);
    const commit = JSON.parse(body);
    requests.push(body);
    if (new Headers(init?.headers).get('X-Paint-Document-Version') !== '3') return new Response(null, { status: 409 });
    let receipt = receipts.get(commit.id);
    if (receipt && receipt.body !== body) return new Response(null, { status: 409 });
    if (!receipt) {
      if (commit.expectedRevision !== revision) return new Response(null, { status: 409 });
      Y.applyUpdate(f.doc, decodeRoomBytes(commit.update, limits.updateBytes));
      receipt = { body, ack: { v: 1, type: 'ack', id: commit.id, epoch: 1, revision: ++revision, durable: true } };
      receipts.set(commit.id, receipt);
    }
    if (loseResponse) {
      loseResponse = false;
      throw new Error('Response lost');
    }
    return Response.json(badReceipt ? { ...(receipt.ack as object), durable: false } : receipt.ack);
  });
  return {
    ...f,
    identity,
    credential,
    stage,
    options,
    requests,
    receipts,
    journal: () => openRoomV3Journal(identity, name),
    prepare: () => prepareRoomV3Correction(options),
    api: createRoomV3Api({ fetch }),
    uploadAssets: vi.fn(async () => {}),
    loseResponse: () => {
      loseResponse = true;
    },
    badReceipt: (value: boolean) => {
      badReceipt = value;
    },
    revision: () => revision,
  };
}
