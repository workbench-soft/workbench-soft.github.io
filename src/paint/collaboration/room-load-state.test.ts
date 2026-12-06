import * as Y from 'yjs';
import { describe, expect, it } from 'vitest';
import { createSharedRoom, loadSharedRoom } from './room-project';
import { roomProjectFixture } from './room-project-service-fixture';
import { roomTestIdentity as identity } from './room-load-fixture';
import { serverState } from './room-load-state';
import { validateRoomDocument } from './room-load-document';

describe('shared service state validation', () => {
  it('binds the reply to the stored room/member and rejects version, expiry and revision regressions', async () => {
    const f = roomProjectFixture();
    const ready = await createSharedRoom({ ...f, name: 'State validation', identity, consent: true });
    const state = ready.state!;
    for (const changed of [
      { ...state, room: 'f'.repeat(32) },
      { ...state, revision: -1 },
      { ...state, v: 2 },
      { ...state, member: { ...state.member, id: crypto.randomUUID() } },
      { ...state, member: { ...state.member, expiresAt: Date.now() - 1 } },
      { ...state, documentVersion: 2 },
      { ...state, durable: false },
    ])
      expect(() => serverState(changed, ready.record)).toThrow();
    f.changeState((value) => ({ ...value, revision: 0 }));
    await expect(loadSharedRoom({ ...f, record: ready.record })).rejects.toMatchObject({ code: 'operation' });
    expect(f.records.get(ready.record.id)?.document).toEqual(ready.record.document);
    ready.dispose();
    f.doc.destroy();
  });

  it('bounds the authenticated roster and strips authority or secrets from transient presence', async () => {
    const f = roomProjectFixture();
    const ready = await createSharedRoom({ ...f, name: 'Roster', identity, consent: true });
    const peer = {
      member: ready.state!.member,
      presence: {
        version: 1,
        user: { name: 'Peer', color: '#123456', token: 'private' },
        tool: 'brush',
        cursor: null,
        selection: null,
        stroke: null,
        role: 'owner',
      },
    };
    const parsed = serverState({ ...ready.state, participants: [peer] }, ready.record, { width: 2, height: 2 });
    expect(parsed.participants[0].presence?.user).toEqual({ name: 'Peer', color: '#123456' });
    expect(JSON.stringify(parsed.participants[0].presence)).not.toContain('private');
    expect(() => serverState({ ...ready.state, participants: Array(33).fill(peer) }, ready.record)).toThrow();
    expect(() => serverState({ ...ready.state, participants: [peer, peer] }, ready.record)).toThrow();
    ready.dispose();
    f.doc.destroy();
  });

  it('rejects unknown roots, hidden shape contents, unknown layer fields and invalid raster bounds', async () => {
    const f = roomProjectFixture();
    const ready = await createSharedRoom({ ...f, name: 'Schema', identity, consent: true });
    const bytes = Y.encodeStateAsUpdate(ready.doc);
    const layer = validateRoomDocument(ready.doc).layers[0].id;
    const mutations = [
      (doc: Y.Doc) => doc.getMap('unknown').set('unexpected', true),
      (doc: Y.Doc) => doc.getMap<Y.Map<unknown>>('paint:layers:v1').get(layer)!.set('ignored', true),
      (doc: Y.Doc) =>
        doc
          .getArray('paint:raster:v1')
          .push([
            { layerId: layer, patch: { pixelCount: 4, runs: [{ start: 4, rgba: new Uint8Array([1, 2, 3, 4]) }] } },
          ]),
    ];
    for (const mutate of mutations) {
      const doc = new Y.Doc();
      Y.applyUpdate(doc, bytes);
      mutate(doc);
      expect(() => validateRoomDocument(doc)).toThrow();
      doc.destroy();
    }
    const mixed = new Y.Doc();
    mixed.getArray('paint:metadata:v1').push(['hidden list']);
    const hidden = new Y.Doc();
    Y.applyUpdate(hidden, Y.encodeStateAsUpdate(mixed));
    expect(() => validateRoomDocument(hidden)).toThrow();
    mixed.destroy();
    hidden.destroy();
    ready.dispose();
    f.doc.destroy();
  });
});
