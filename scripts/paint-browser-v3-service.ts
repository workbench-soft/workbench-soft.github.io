import * as Y from 'yjs';
import { limits } from '../apps/paint/src/protocol';
import { v2Document, v2Layer, v2Member } from '../src/paint/collaboration/document-v2-fixture';
import { documentV2Roots } from '../src/paint/collaboration/document-v2-types';
import { initializeDocumentV3Corrections } from '../src/paint/collaboration/document-v3-correction-command';
import { encodeRoomBytes, decodeRoomBytes } from '../src/paint/collaboration/room-bytes';
import { roomAssetIdentity } from '../src/paint/collaboration/room-asset-identity';
import { readDocumentV3 } from '../src/paint/collaboration/document-v3-read';
import type { RoomV3State } from '../src/paint/collaboration/room-v3-state';
import { addFixturePeerRaster } from './paint-browser-v3-peer-raster';

export type FixtureOptions = { role?: 'editor' | 'viewer'; locked?: boolean; patterned?: boolean };

export async function browserV3Service(publish: (message: unknown) => void, options: FixtureOptions = {}) {
  const credential = { room: 'a'.repeat(32), token: 'b'.repeat(64) };
  const member = { id: v2Member, role: options.role ?? 'editor', expiresAt: Date.now() + 3_600_000 };
  const doc = v2Document(16, 8);
  initializeDocumentV3Corrections(doc);
  const bytes = new Uint8Array(16 * 8 * 4);
  for (let i = 0; i < bytes.length; i += 4) {
    const red = options.patterned ? 40 + ((i / 4) % 16) * 10 : 80;
    bytes.set([red, 90, 100, 255], i);
  }
  const ref = { width: 16, height: 8, kind: 'rgba' as const };
  const { digest, contentHash } = await roomAssetIdentity(bytes, ref, 2);
  const layer = doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(v2Layer)!;
  layer.set('asset', digest);
  if (options.locked) layer.set('locked', true);
  let revision = 1;
  const state = (): RoomV3State => ({
    v: 1,
    type: 'state',
    room: credential.room,
    name: 'Browser shared corrections',
    member,
    documentVersion: 3,
    epoch: 1,
    revision,
    durable: true,
    participants: [],
    update: encodeRoomBytes(Y.encodeStateAsUpdate(doc)),
  });
  const requests: string[] = [];
  let gate: Promise<void> | undefined;
  let release: (() => void) | undefined;
  const fetch: typeof globalThis.fetch = async (input, init) => {
    const headers = new Headers(init?.headers);
    if (
      headers.get('X-Paint-Document-Version') !== '3' ||
      headers.get('Authorization') !== 'Bearer ' + credential.token
    )
      return new Response(null, { status: 403 });
    const path = new URL(String(input)).pathname;
    if (path.endsWith('/tickets'))
      return Response.json({ v: 1, ticket: 'c'.repeat(64), expiresAt: Date.now() + 30_000 });
    if (path.endsWith('/state')) return Response.json(state());
    if (path.endsWith('/assets/' + digest))
      return new Response(bytes, {
        headers: {
          'Content-Type': 'application/vnd.paint.rgba',
          'X-Paint-Width': '16',
          'X-Paint-Height': '8',
          'X-Paint-Content-SHA256': contentHash,
        },
      });
    if (!path.endsWith('/commits')) return new Response(null, { status: 404 });
    await gate;
    const commit = JSON.parse(String(init?.body));
    if (commit.expectedRevision !== revision) return new Response(null, { status: 409 });
    Y.applyUpdate(doc, decodeRoomBytes(commit.update, limits.updateBytes));
    readDocumentV3(doc);
    requests.push(commit.id);
    const ack = { v: 1, type: 'ack', id: commit.id, epoch: 1, revision: ++revision, durable: true };
    publish({ ...ack, type: 'update', update: commit.update });
    return Response.json(ack);
  };
  return {
    credential,
    member,
    state,
    fetch,
    requests,
    doc,
    peerRaster: () => publish(addFixturePeerRaster(doc, ++revision)),
    pause() {
      gate = new Promise<void>((resolve) => {
        release = resolve;
      });
    },
    resume() {
      release?.();
      gate = undefined;
      release = undefined;
    },
  };
}
