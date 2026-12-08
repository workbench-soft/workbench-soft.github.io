import 'fake-indexeddb/auto';
import * as Y from 'yjs';
import { vi } from 'vitest';
import { limits, serviceOrigin, type GenerationList, type Role } from '../../../apps/paint/src/protocol';
import { roomV3Fixture, member, credential } from './room-v3-fixture';
import { v2Id, v2Layer, v2LayerValue, v2Operations } from './document-v2-fixture';
import { initialRoomDocumentV2 } from './room-project-document-v2';
import { initializeDocumentV3Corrections } from './document-v3-correction-command';
import { encodeRoomBytes, decodeRoomBytes } from './room-bytes';
import { readDocumentV3 } from './document-v3-read';
import { membershipAssetResponse } from './room-v3-membership-asset-fixture';
import { checkpointSocket } from './room-v3-checkpoint-socket-fixture';
import type { V3SessionOptions } from './room-v3-session-types';
import type { V3CheckpointReceipt } from './room-v3-checkpoint-draft';

export async function v3RestoreServiceFixture(role: Role = 'editor') {
  const f = await roomV3Fixture();
  f.edit(1);
  v2Operations(f.doc).push([
    { id: v2Id(91), author: member.id, epoch: 1, layerId: v2Layer, kind: 'patch',
      patch: { pixelCount: 8, runs: [{ start: 0, rgba: Uint8Array.of(20, 21, 22, 255) }] } },
  ]);
  const actor = { ...member, role };
  const retained = { ...f.state(3), member: actor };
  const current = new Y.Doc();
  Y.applyUpdate(current, initialRoomDocumentV2({ version: 1, width: 4, height: 2 }, [v2LayerValue()], 2));
  initializeDocumentV3Corrections(current);
  let doc = current, epoch = 2, revision = 4, lost = false;
  let receipt: V3CheckpointReceipt | undefined;
  const requests: string[] = [], uploads: string[] = [];
  const listing: GenerationList = {
    v: 1, epoch: 2, revision: 4,
    retained: [{ epoch: 1, revision: 3, expiresAt: Date.now() + 60_000, reason: 'checkpoint', width: 4, height: 2, layers: 1 }],
  };
  const state = () => ({ ...f.state(revision), member: actor, epoch, update: encodeRoomBytes(Y.encodeStateAsUpdate(doc)) });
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
      const source = readDocumentV3(doc).assets.has(path.split('/').at(-1)!) ? doc : f.doc;
      return membershipAssetResponse(source, f.assets, path, init, body, Response.json);
    }
    if (path.endsWith('/generations/1')) return Response.json(retained);
    if (!path.endsWith('/generations')) return new Response(null, { status: 404 });
    if (init?.method === 'GET') return Response.json(listing);
    requests.push(String(init?.body));
    if (receipt) {
      if (requests[0] !== requests.at(-1)) return new Response(null, { status: 409 });
    } else {
      if (role === 'viewer' || body.reason !== 'restore' || body.expectedEpoch !== epoch || body.expectedRevision !== revision)
        return new Response(null, { status: 409 });
      doc = new Y.Doc();
      Y.applyUpdate(doc, decodeRoomBytes(body.update, limits.documentBytes));
      receipt = { id: body.id, epoch: ++epoch, revision: ++revision };
    }
    if (lost) {
      lost = false;
      throw new Error('Restore response lost');
    }
    return Response.json({ v: 1, type: 'ack', ...receipt, durable: true });
  };
  const key = 'paint:v3:restore:test:' + crypto.randomUUID();
  const options: V3SessionOptions = {
    origin: serviceOrigin, fetch, credential, memberId: actor.id, epoch: 2, consent: true,
    assertActive: () => {}, publish: vi.fn<V3SessionOptions['publish']>(), journalName: key,
    assetDatabase: key + ':assets', enableRestores: true, websocket: () => checkpointSocket(state),
  };
  return {
    ...f, options, state, retained, listing, requests, uploads,
    loseResponse: () => { lost = true; },
    close: () => new Set([current, doc, f.doc]).forEach((value) => value.destroy()),
  };
}
