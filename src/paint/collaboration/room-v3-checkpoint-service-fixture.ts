import 'fake-indexeddb/auto';
import * as Y from 'yjs';
import { vi } from 'vitest';
import { limits, serviceOrigin } from '../../../apps/paint/src/protocol';
import { roomV3Fixture, member, credential } from './room-v3-fixture';
import { encodeRoomBytes, decodeRoomBytes } from './room-bytes';
import { membershipAssetResponse } from './room-v3-membership-asset-fixture';
import { TestRoomSocket } from './room-session-socket-fixture';
import type { V3SessionOptions } from './room-v3-session-types';
import type { V3CheckpointReceipt } from './room-v3-checkpoint-draft';

export async function v3CheckpointServiceFixture() {
  const f = await roomV3Fixture();
  let doc = f.doc,
    epoch = 1,
    revision = 1,
    lost = false;
  const owner = { ...member, role: 'owner' as const };
  const requests: string[] = [];
  let receipt: V3CheckpointReceipt | undefined;
  const uploads: string[] = [];
  const state = () => ({ ...f.state(revision), member: owner, epoch, update: encodeRoomBytes(Y.encodeStateAsUpdate(doc)) });
  const fetch: typeof globalThis.fetch = async (input, init) => {
    const path = new URL(String(input)).pathname;
    const headers = new Headers(init?.headers);
    if (headers.get('X-Paint-Document-Version') !== '3' ||
        headers.get('Authorization') !== 'Bearer ' + credential.token) return new Response(null, { status: 403 });
    const body = typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body;
    if (path.endsWith('/tickets'))
      return Response.json({ v: 1, ticket: 'c'.repeat(64), expiresAt: Date.now() + 30_000 });
    if (path.endsWith('/state')) return Response.json(state());
    if (path.endsWith('/session')) {
      const { type: _type, update: _update, durable: _durable, participants: _participants, ...info } = state();
      return Response.json({ ...info, initialized: true });
    }
    if (path.includes('/assets/')) {
      if (init?.method === 'PUT') uploads.push(path.split('/').at(-1)!);
      return membershipAssetResponse(doc, f.assets, path, init, body, Response.json);
    }
    if (path.endsWith('/commits')) {
      if (body.epoch !== epoch || body.expectedRevision !== revision) return new Response(null, { status: 409 });
      Y.applyUpdate(doc, decodeRoomBytes(body.update, limits.updateBytes));
      return Response.json({ v: 1, type: 'ack', id: body.id, epoch, revision: ++revision, durable: true });
    }
    if (!path.endsWith('/generations')) return new Response(null, { status: 404 });
    requests.push(String(init?.body));
    if (receipt) {
      if (requests[0] !== requests.at(-1)) return new Response(null, { status: 409 });
    } else {
      if (body.expectedEpoch !== epoch || body.expectedRevision !== revision) return new Response(null, { status: 409 });
      const next = new Y.Doc();
      Y.applyUpdate(next, decodeRoomBytes(body.update, limits.documentBytes));
      doc = next;
      receipt = { id: body.id, epoch: ++epoch, revision: ++revision };
    }
    if (lost) {
      lost = false;
      throw new Error('Generation response lost');
    }
    return Response.json({ v: 1, type: 'ack', ...receipt, durable: true });
  };
  const key = 'paint:v3:checkpoint:test:' + crypto.randomUUID();
  const options: V3SessionOptions = {
    origin: serviceOrigin,
    fetch,
    credential,
    memberId: owner.id,
    epoch: 1,
    consent: true,
    assertActive: () => {},
    publish: vi.fn(),
    journalName: key,
    assetDatabase: key + ':assets',
    enableCheckpoints: true,
    websocket() {
      const socket = new TestRoomSocket();
      socket.protocol = 'paint.v3';
      queueMicrotask(() => {
        socket.open();
        socket.receive(state());
      });
      return socket;
    },
  };
  return {
    ...f,
    owner,
    options,
    state,
    requests,
    uploads,
    loseResponse: () => {
      lost = true;
    },
    close() {
      if (doc !== f.doc) doc.destroy();
      f.doc.destroy();
    },
  };
}
