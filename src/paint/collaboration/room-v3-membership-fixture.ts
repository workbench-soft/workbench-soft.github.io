import 'fake-indexeddb/auto';
import * as Y from 'yjs';
import { vi } from 'vitest';
import { createRoomV3Api } from './room-v3-api';
import { openV3MembershipStorage } from './room-v3-membership-storage';
import { readDocumentV3 } from './document-v3-read';
import { v2Member, v2Peer } from './document-v2-fixture';
import { roomV3Fixture } from './room-v3-fixture';
import { decodeRoomBytes, encodeRoomBytes } from './room-bytes';
import { limits } from '../../../apps/paint/src/protocol';
import type { V3ShareSource } from './room-v3-membership-types';
import { TestRoomSocket } from './room-session-socket-fixture';

export async function v3MembershipFixture() {
  const f = await roomV3Fixture();
  f.doc.destroy();
  const doc = new Y.Doc();
  const key = 'paint:v3:membership:test:' + crypto.randomUUID();
  const storage = await openV3MembershipStorage(key);
  const assets = new Map<string, Uint8Array>();
  const requests: { path: string; body: unknown; token: string | null }[] = [];
  let reserved: { room: string; token: string; name: string } | undefined;
  let initialized = false, joinedToken: string | undefined, lost = '';
  const owner = { id: v2Member, role: 'owner' as const, expiresAt: Date.now() + 3_600_000 };
  const editor = { ...owner, id: v2Peer, role: 'editor' as const };
  const info = (member = owner as typeof owner | typeof editor) => ({
    v: 1, room: reserved!.room, name: reserved!.name, member, documentVersion: 3, epoch: 1,
    revision: Number(initialized), initialized,
  });
  const source: V3ShareSource = { width: 4, height: 2, layers: [{
    name: 'Original', visible: true, locked: false, opacity: 1, blend: 'source-over',
    pixels: new Uint8ClampedArray(f.pixels), colorCorrection: f.local,
  }], compositionCorrection: { version: 3, records: f.local.records.map(({mask: _mask, ...rest}) => rest) } };
  let firstInitialize: string | undefined;
  const fetch = vi.fn<typeof globalThis.fetch>(async (input, init) => {
    const path = new URL(String(input)).pathname;
    const headers = new Headers(init?.headers);
    if (headers.get('X-Paint-Document-Version') !== '3') return new Response(null, { status: 409 });
    const token = headers.get('Authorization')?.slice(7) ?? null;
    const body = typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body;
    requests.push({ path, body, token });
    const reply = (value: unknown) => {
      if (lost && path.endsWith(lost)) { lost = ''; throw new Error('Lost response'); }
      return Response.json(value);
    };
    if (path === '/v1/rooms') {
      reserved ??= body;
      if (JSON.stringify(reserved) !== JSON.stringify(body)) return new Response(null, { status: 409 });
      return reply(info());
    }
    if (path.endsWith('/join')) {
      joinedToken ??= body.token;
      return body.token === joinedToken ? reply(info(editor)) : new Response(null, { status: 403 });
    }
    if (token !== reserved?.token && token !== joinedToken) return new Response(null, { status: 403 });
    const member = token === joinedToken ? editor : owner;
    if (path.endsWith('/session')) return reply(info(member));
    if (path.endsWith('/tickets')) return reply({ v: 1, ticket: 'c'.repeat(64), expiresAt: Date.now() + 30000 });
    if (path.includes('/assets/')) {
      const digest = path.split('/').at(-1)!;
      if (init?.method === 'PUT') {
        assets.set(digest, new Uint8Array(body));
        return reply({ v: 1, durable: true });
      }
      const ref = readDocumentV3(doc).assets.get(digest)!;
      const { roomAssetIdentity } = await import('./room-asset-identity');
      const bytes = assets.get(digest)!;
      return new Response(new Uint8Array(bytes), { headers: {
        'Content-Type': 'application/vnd.paint.rgba', 'X-Paint-Width': String(ref.width),
        'X-Paint-Height': String(ref.height), 'X-Paint-Content-SHA256': (await roomAssetIdentity(bytes, ref, 2)).contentHash,
      } });
    }
    if (path.endsWith('/initialize')) {
      const serialized = JSON.stringify(body);
      firstInitialize ??= serialized;
      if (firstInitialize !== serialized) return new Response(null, { status: 409 });
      Y.applyUpdate(doc, decodeRoomBytes(body.update, limits.documentBytes));
      initialized = true;
      return reply({ v: 1, type: 'ack', id: body.id, epoch: 1, revision: 1, durable: true });
    }
    return new Response(null, { status: 404 });
  });
  return {
    storage, doc, source, assets, requests, fetch, owner, editor,
    api: createRoomV3Api({ fetch }), claim: vi.fn(async (_id: string) => {}), assertActive: () => {},
    loseResponse: (suffix: string) => { lost = suffix; }, identity: { name: 'Painter', color: '#3260cc' },
    journalName: key + ':journal', assetDatabase: key + ':assets',
    websocket() {
      const socket = new TestRoomSocket(); socket.protocol = 'paint.v3';
      queueMicrotask(() => {
        socket.open();
        const { initialized: _initialized, ...state } = info();
        socket.receive({ ...state, type: 'state', durable: true, participants: [], update: encodeRoomBytes(Y.encodeStateAsUpdate(doc)) });
      });
      return socket;
    },
  };
}
