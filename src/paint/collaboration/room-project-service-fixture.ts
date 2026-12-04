import * as Y from 'yjs';
import type { State } from '../../../apps/paint/src/protocol';
import { createRoomApi } from './room-api';
import { decodeRoomBytes, encodeRoomBytes } from './room-bytes';
import { roomMemoryFixture } from './room-project-memory-fixture';
import { roomProjectAuthorityFixture } from './room-project-authority-fixture';
import { roomProjectAssetsFixture } from './room-project-assets-fixture';
import { roomProjectSourceFixture } from './room-project-source-fixture';

export function roomProjectFixture(documentVersion: 1 | 2 = 1) {
  const memory = roomMemoryFixture();
  const doc = new Y.Doc();
  const requests: { path: string; method: string; body: any; authorization: string | null; saved: boolean }[] = [];
  let initialized = false,
    revision = 0;
  const flags = {
    failInitialize: false,
    failJoinAfterAccept: false,
    failState: false,
    viewer: false,
    corruptAsset: false,
  };
  let changeState: (state: State) => unknown = (state) => state;
  const authority = roomProjectAuthorityFixture(documentVersion, flags, () => ({ initialized, revision }));
  const assets = roomProjectAssetsFixture(documentVersion, flags);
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
    if (path === '/v1/rooms') return authority.reserve(body);
    if (path.endsWith('/join')) return authority.join(body);
    let member = authority.members.get(token);
    if (!member) return new Response(null, { status: 403 });
    if (flags.viewer) member = { ...member, role: 'viewer' };
    if (path.includes('/assets/')) return assets.request(path.split('/').at(-1)!, method, headers, body);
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
    if (path.endsWith('/session')) return Response.json(authority.info(member));
    if (path.endsWith('/state')) {
      if (flags.failState) {
        flags.failState = false;
        throw new Error('Network interrupted');
      }
      return Response.json(
        changeState({
          v: 1,
          type: 'state',
          room: authority.info(member).room,
          name: authority.info(member).name,
          member,
          revision,
          ...authority.version,
          update: encodeRoomBytes(Y.encodeStateAsUpdate(doc)),
          durable: true,
          participants: [],
        }),
      );
    }
    throw new Error('Unexpected fixture route');
  };
  const api = createRoomApi({ origin: 'http://127.0.0.1:8789', fetch: request });
  const source = roomProjectSourceFixture();
  return {
    ...memory,
    api,
    doc,
    source,
    flags,
    requests,
    members: authority.members,
    serverAssets: assets.assets,
    invite: authority.invite,
    changeState: (change: (state: State) => unknown) => {
      changeState = change;
    },
  };
}
