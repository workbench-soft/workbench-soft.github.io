import * as Y from 'yjs';
import type { Member, State } from '../../../apps/paint/src/protocol';
import { createRoomApi } from './room-api';
import { decodeRoomBytes, encodeRoomBytes, sha256 } from './room-bytes';
import { roomMemoryFixture } from './room-project-memory-fixture';
import type { ShareSource } from './share-source-types';

export function roomProjectFixture(documentVersion: 1 | 2 = 1) {
  const memory = roomMemoryFixture();
  const doc = new Y.Doc();
  const members = new Map<string, Member>();
  const assets = new Map<
    string,
    { bytes: Uint8Array; width: number; height: number; kind?: 'rgba' | 'mask'; contentHash?: string }
  >();
  const requests: { path: string; method: string; body: any; authorization: string | null; saved: boolean }[] = [];
  const invite = 'b'.repeat(64);
  let room = '',
    name = '',
    initialized = false,
    revision = 0,
    used = false;
  const flags = {
    failInitialize: false,
    failJoinAfterAccept: false,
    failState: false,
    viewer: false,
    corruptAsset: false,
  };
  let changeState: (state: State) => unknown = (state) => state;
  const version = { documentVersion, ...(documentVersion === 2 ? { epoch: 1 } : {}) };
  const info = (member: Member) => ({ v: 1, room, name, initialized, revision, ...version, member });
  const request: typeof fetch = async (input, init) => {
    const url = new URL(String(input));
    const path = url.pathname;
    const method = init?.method ?? 'GET';
    const headers = new Headers(init?.headers);
    const authorization = headers.get('Authorization');
    const token = authorization?.slice(7) ?? '';
    const body = typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body;
    const saved = [...memory.records.values()].some((record) => record.token === (body?.token ?? token));
    requests.push({ path, method, body, authorization, saved });
    if (path === '/v1/rooms') {
      if ((body.documentVersion ?? 1) !== documentVersion) return new Response(null, { status: 409 });
      room = body.room;
      name = body.name;
      if (!members.has(body.token))
        members.set(body.token, { id: crypto.randomUUID(), role: 'owner', expiresAt: Date.now() + 86400000 });
      return Response.json(info(members.get(body.token)!));
    }
    if (path.endsWith('/join')) {
      if (!members.has(body.token)) {
        if (used || body.invite !== invite) return new Response(null, { status: 403 });
        used = true;
        members.set(body.token, { id: crypto.randomUUID(), role: 'editor', expiresAt: Date.now() + 86400000 });
      }
      if (flags.failJoinAfterAccept) {
        flags.failJoinAfterAccept = false;
        throw new Error('Response interrupted');
      }
      return Response.json(info(members.get(body.token)!));
    }
    let member = members.get(token);
    if (!member) return new Response(null, { status: 403 });
    if (flags.viewer) member = { ...member, role: 'viewer' };
    if (path.includes('/assets/')) {
      const digest = path.split('/').at(-1)!;
      if (method === 'PUT') {
        assets.set(digest, {
          bytes: new Uint8Array(body),
          width: Number(headers.get('X-Paint-Width')),
          height: Number(headers.get('X-Paint-Height')),
          kind: headers.get('Content-Type') === 'application/vnd.paint.mask8' ? 'mask' : 'rgba',
          contentHash: headers.get('X-Paint-Content-SHA256') ?? undefined,
        });
        return new Response(null, { status: 204 });
      }
      const asset = assets.get(digest);
      if (!asset) return new Response(null, { status: 404 });
      const bytes = new Uint8Array(asset.bytes);
      if (flags.corruptAsset) bytes[0] ^= 255;
      return new Response(bytes, {
        headers: {
          'Content-Type': asset.kind === 'mask' ? 'application/vnd.paint.mask8' : 'application/vnd.paint.rgba',
          'X-Paint-Width': String(asset.width),
          'X-Paint-Height': String(asset.height),
          ...(documentVersion === 2
            ? { 'X-Paint-Content-SHA256': asset.contentHash ?? (await sha256(asset.bytes)) }
            : {}),
        },
      });
    }
    if (path.endsWith('/initialize')) {
      if (flags.failInitialize) {
        flags.failInitialize = false;
        throw new Error('Network interrupted');
      }
      Y.applyUpdate(doc, decodeRoomBytes(body.update, 8_388_608));
      initialized = true;
      revision = Math.max(1, revision);
      return Response.json({
        v: 1,
        type: 'ack',
        id: body.id,
        revision,
        durable: true,
        ...(documentVersion === 2 ? { epoch: 1 } : {}),
      });
    }
    if (path.endsWith('/session')) return Response.json(info(member));
    if (path.endsWith('/state')) {
      if (flags.failState) {
        flags.failState = false;
        throw new Error('Network interrupted');
      }
      return Response.json(
        changeState({
          v: 1,
          type: 'state',
          room,
          name,
          member,
          revision,
          ...version,
          update: encodeRoomBytes(Y.encodeStateAsUpdate(doc)),
          durable: true,
          participants: [],
        }),
      );
    }
    throw new Error('Unexpected fixture route');
  };
  const api = createRoomApi({ origin: 'http://127.0.0.1:8789', fetch: request });
  const source: ShareSource = {
    width: 2,
    height: 2,
    layers: [
      {
        name: 'Ink',
        visible: true,
        locked: false,
        opacity: 1,
        blend: 'source-over',
        pixels: new Uint8ClampedArray([10, 20, 30, 255, 40, 50, 60, 255, 70, 80, 90, 255, 100, 110, 120, 255]),
      },
    ],
  };
  return {
    ...memory,
    api,
    doc,
    source,
    flags,
    requests,
    members,
    serverAssets: assets,
    invite,
    changeState: (change: (state: State) => unknown) => {
      changeState = change;
    },
  };
}
