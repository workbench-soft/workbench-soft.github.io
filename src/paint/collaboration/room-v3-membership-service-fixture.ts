import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { v2Member, v2Peer } from './document-v2-fixture';
import { decodeRoomBytes, encodeRoomBytes } from './room-bytes';
import { membershipAssetResponse } from './room-v3-membership-asset-fixture';

export function createV3MembershipTestService() {
  const doc = new Y.Doc();
  const assets = new Map<string, Uint8Array>();
  const requests: { path: string; body: unknown; token: string | null }[] = [];
  let reserved: { room: string; token: string; name: string } | undefined;
  let initialized = false,
    joinedToken: string | undefined,
    lost = '';
  const owner = { id: v2Member, role: 'owner' as const, expiresAt: Date.now() + 3_600_000 };
  const editor = { ...owner, id: v2Peer, role: 'editor' as const };
  const info = (member = owner as typeof owner | typeof editor) => ({
    v: 1,
    room: reserved!.room,
    name: reserved!.name,
    member,
    documentVersion: 3,
    epoch: 1,
    revision: Number(initialized),
    initialized,
  });
  let firstInitialize: string | undefined;
  const fetch: typeof globalThis.fetch = async (input, init) => {
    const path = new URL(String(input)).pathname;
    const headers = new Headers(init?.headers);
    if (headers.get('X-Paint-Document-Version') !== '3') return new Response(null, { status: 409 });
    const token = headers.get('Authorization')?.slice(7) ?? null;
    const body = typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body;
    requests.push({ path, body, token });
    const reply = (value: unknown) => {
      if (lost && path.endsWith(lost)) {
        lost = '';
        throw new Error('Lost response');
      }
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
    if (path.includes('/assets/')) return membershipAssetResponse(doc, assets, path, init, body, reply);
    if (path.endsWith('/initialize')) {
      const serialized = JSON.stringify(body);
      firstInitialize ??= serialized;
      if (firstInitialize !== serialized) return new Response(null, { status: 409 });
      Y.applyUpdate(doc, decodeRoomBytes(body.update, limits.documentBytes));
      initialized = true;
      return reply({ v: 1, type: 'ack', id: body.id, epoch: 1, revision: 1, durable: true });
    }
    return new Response(null, { status: 404 });
  };

  return {
    doc,
    assets,
    requests,
    fetch,
    owner,
    editor,
    loseResponse: (suffix: string) => {
      lost = suffix;
    },
    state() {
      const { initialized: _initialized, ...state } = info();
      return {
        ...state,
        type: 'state',
        durable: true,
        participants: [],
        update: encodeRoomBytes(Y.encodeStateAsUpdate(doc)),
      };
    },
  };
}
