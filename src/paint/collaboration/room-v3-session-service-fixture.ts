import 'fake-indexeddb/auto';
import * as Y from 'yjs';
import { vi } from 'vitest';
import { limits, serviceOrigin } from '../../../apps/paint/src/protocol';
import { roomV3Fixture, credential, member } from './room-v3-fixture';
import { TestRoomSocket } from './room-session-socket-fixture';
import { decodeRoomBytes } from './room-bytes';
import { roomAssetIdentity } from './room-asset-identity';
import type { V3SessionOptions } from './room-v3-session-types';

export async function v3SessionServiceFixture() {
  const f = await roomV3Fixture();
  const sockets: TestRoomSocket[] = [];
  const protocols: string[][] = [];
  const receipts = new Map<string, { body: string; ack: unknown }>();
  const requests: string[] = [];
  let revision = 1, loseResponse = false, revoked = false;
  const current = () => f.state(revision);
  const publish = (message: unknown) => {
    for (const socket of sockets) if (socket.readyState === 1) socket.receive(message);
  };
  const fetch: typeof globalThis.fetch = async (input, init) => {
    if (revoked) return new Response(null, { status: 403 });
    const headers = new Headers(init?.headers);
    if (headers.get('X-Paint-Document-Version') !== '3' || headers.get('Authorization') !== 'Bearer ' + credential.token)
      return new Response(null, { status: 403 });
    const path = new URL(String(input)).pathname;
    if (path.endsWith('/tickets')) return Response.json({ v: 1, ticket: 'c'.repeat(64), expiresAt: Date.now() + 30_000 });
    if (path.endsWith('/state')) return Response.json(current());
    if (path.includes('/assets/')) {
      const digest = path.split('/').at(-1)!;
      const width = digest === f.digest ? 4 : 2, height = 2;
      if (init?.method === 'PUT') {
        const bytes = new Uint8Array(init.body as Uint8Array);
        const identity = await roomAssetIdentity(bytes, { width, height, kind: 'rgba' }, 2);
        if (identity.digest !== digest) return new Response(null, { status: 400 });
        f.assets.set(digest, bytes);
        return new Response(null, { status: 204 });
      }
      const bytes = f.assets.get(digest);
      if (!bytes) return new Response(null, { status: 404 });
      const { contentHash } = await roomAssetIdentity(bytes, { width, height, kind: 'rgba' }, 2);
      return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'application/vnd.paint.rgba',
        'X-Paint-Width': String(width), 'X-Paint-Height': String(height), 'X-Paint-Content-SHA256': contentHash } });
    }
    if (!path.endsWith('/commits')) return new Response(null, { status: 404 });
    const body = String(init?.body), commit = JSON.parse(body);
    requests.push(body);
    let receipt = receipts.get(commit.id);
    if (receipt && receipt.body !== body) return new Response(null, { status: 409 });
    if (!receipt) {
      if (commit.expectedRevision !== revision) return new Response(null, { status: 409 });
      Y.applyUpdate(f.doc, decodeRoomBytes(commit.update, limits.updateBytes));
      receipt = { body, ack: { v: 1, type: 'ack', id: commit.id, epoch: 1, revision: ++revision, durable: true } };
      receipts.set(commit.id, receipt);
      publish({ v: 1, type: 'update', id: commit.id, epoch: 1, revision, update: commit.update, durable: true });
    }
    if (loseResponse) {
      loseResponse = false;
      throw new Error('Response lost');
    }
    return Response.json(receipt.ack);
  };
  const key = 'paint:v3:session:test:' + crypto.randomUUID();
  const options: V3SessionOptions = {
    origin: serviceOrigin, fetch, credential, memberId: member.id, epoch: 1, consent: true,
    assertActive: () => {}, publish: vi.fn(), journalName: key, assetDatabase: key + ':assets',
    websocket(_url, selected) {
      protocols.push(selected);
      const socket = new TestRoomSocket();
      socket.protocol = 'paint.v3';
      sockets.push(socket);
      queueMicrotask(() => { socket.open(); socket.receive(current()); });
      return socket;
    },
  };
  return { ...f, options, requests, receipts, sockets, protocols, current, publish,
    loseResponse: () => { loseResponse = true; },
    revoke: () => { revoked = true; publish({ v: 1, type: 'access-denied', reason: 'access-expired-or-revoked' }); },
    peerEdit() { const update = f.edit(revision); revision++; publish(update); },
  };
}
