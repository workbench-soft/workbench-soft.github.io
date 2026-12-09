import 'fake-indexeddb/auto';
import * as Y from 'yjs';
import { vi } from 'vitest';
import { limits, serviceOrigin, type Role } from '../../../apps/paint/src/protocol';
import { credential } from './room-v3-fixture';
import { restoreArtwork } from './room-v3-restore-artwork-fixture';
import { encodeRoomBytes, decodeRoomBytes } from './room-bytes';
import { readDocumentV3 } from './document-v3-read';
import { membershipAssetResponse } from './room-v3-membership-asset-fixture';
import { checkpointSocket } from './room-v3-checkpoint-socket-fixture';
import type { V3SessionOptions } from './room-v3-session-types';
import type { V3CheckpointReceipt } from './room-v3-checkpoint-draft';
import { authorizedRestoreFixture, generationRejectionFixture } from './room-v3-rejection-fixture';

export async function v3RestoreServiceFixture(role: Role = 'editor') {
  const { f, actor, retained, current, listing } = await restoreArtwork(role);
  let doc = current,
    epoch = 2,
    revision = 4;
  let lose = false;
  const rejection = generationRejectionFixture();
  let receipt: V3CheckpointReceipt | undefined;
  const requests: string[] = [],
    uploads: string[] = [];
  const state = () => ({
    ...f.state(revision),
    member: actor,
    epoch,
    update: encodeRoomBytes(Y.encodeStateAsUpdate(doc)),
  });
  const fetch: typeof globalThis.fetch = async (input, init) => {
    const path = new URL(String(input)).pathname;
    if (!authorizedRestoreFixture(init)) return new Response(null, { status: 403 });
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
    if (path.endsWith('/generations/outcome')) return rejection.outcome(body, epoch, revision);
    if (!path.endsWith('/generations')) return new Response(null, { status: 404 });
    if (init?.method === 'GET') return Response.json(listing);
    requests.push(String(init?.body));
    const rejected = rejection.reject(() => ++revision);
    if (rejected) return rejected;
    if (receipt) {
      if (requests[0] !== requests.at(-1)) return new Response(null, { status: 409 });
    } else {
      if (body.reason !== 'restore' || body.expectedEpoch !== epoch || body.expectedRevision !== revision)
        return new Response(null, { status: 409 });
      if (role === 'viewer') return new Response(null, { status: 403 });
      doc = new Y.Doc();
      Y.applyUpdate(doc, decodeRoomBytes(body.update, limits.documentBytes));
      receipt = { id: body.id, epoch: ++epoch, revision: ++revision };
    }
    if (lose) {
      lose = false;
      throw new Error('Restore response lost');
    }
    return Response.json({ v: 1, type: 'ack', ...receipt, durable: true });
  };
  const key = 'paint:v3:restore:test:' + crypto.randomUUID();
  const options: V3SessionOptions = {
    origin: serviceOrigin,
    fetch,
    credential,
    memberId: actor.id,
    epoch: 2,
    consent: true,
    assertActive: () => {},
    publish: vi.fn<V3SessionOptions['publish']>(),
    journalName: key,
    assetDatabase: key + ':assets',
    enableRestores: true,
    websocket: () => checkpointSocket(state),
  };
  return {
    local: f.local,
    options,
    retained,
    listing,
    requests,
    uploads,
    rejectReplacement: rejection.set,
    loseResponse: () => {
      lose = true;
    },
    close: () => new Set([current, doc, f.doc]).forEach((value) => value.destroy()),
  };
}
