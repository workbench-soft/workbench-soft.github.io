import * as Y from 'yjs';
import { expect, it, vi } from 'vitest';
import { openRoomV3Session } from './room-v3-session';
import { added, merged, v3DocumentSession } from './room-v3-session-document-fixture';
import { readDocumentV3 } from './document-v3-read';
import { v2Id, v2Layer, v2Operations, v2Peer } from './document-v2-fixture';
import { encodeRoomBytes } from './room-bytes';

it('adds, duplicates with a correction, merges and deletes with author Undo and Redo', async () => {
  const f = await v3DocumentSession();
  const { session, edit, shown } = f;
  const states = [shown()];
  try {
    await edit('add', { add: [{ ...f.layer(added, 7), correction: f.local }] });
    states.push(shown());
    expect(states[1]).toEqual([
      ['a', 128, undefined],
      ['b', 7, 1],
    ]);
    await edit('result', { add: [f.layer(merged, 9)], remove: [v2Layer, added] });
    states.push(shown());
    expect(states[2]).toEqual([['c', 9, undefined]]);
    for (let round = 0; round < 2; round++) {
      for (const state of [states[1], states[0]]) {
        expect(await session.undo()).toBe(true);
        expect(shown()).toEqual(state);
      }
      expect(session.status().canUndo).toBe(false);
      for (const state of [states[1], states[2]]) {
        expect(await session.redo()).toBe(true);
        expect(shown()).toEqual(state);
      }
    }
    await expect(edit('delete', { remove: [merged] })).rejects.toMatchObject({ code: 'conflict' });
    expect(session.status()).toMatchObject({ phase: 'ready', pending: false });
    expect(readDocumentV3(f.doc).raster.operations).toHaveLength(0);
  } finally {
    await session.close();
    f.doc.destroy();
  }
});

it('uploads and commits an added layer once after a lost reply', async () => {
  const f = await v3DocumentSession();
  let { session } = f;
  try {
    f.loseResponse();
    await expect(f.edit('add', { add: [f.layer(added, 7)] })).rejects.toMatchObject({ code: 'network' });
    await session.close();
    session = await openRoomV3Session(f.options);
    await session.connect();
    expect(f.requests).toEqual([f.requests[0], f.requests[0]]);
    expect(session.status()).toMatchObject({ phase: 'ready', revision: 2, pending: false, canUndo: true });
    expect(readDocumentV3(f.doc).raster.layers).toHaveLength(2);
  } finally {
    await session.close();
    f.doc.destroy();
  }
});

it('keeps an added layer that a peer painted on', async () => {
  const f = await v3DocumentSession();
  try {
    await f.edit('add', { add: [f.layer(added, 7)] });
    f.peerEdit((revision) => {
      const before = Y.encodeStateVector(f.doc);
      const patch = { pixelCount: 8, runs: [{ start: 0, rgba: Uint8Array.of(1, 2, 3, 255) }] };
      v2Operations(f.doc).push([{ id: v2Id(70), author: v2Peer, epoch: 1, layerId: added, kind: 'patch', patch }]);
      const update = encodeRoomBytes(Y.encodeStateAsUpdate(f.doc, before));
      return { v: 1, type: 'update', id: v2Id(71), epoch: 1, revision: revision + 1, durable: true, update };
    });
    await vi.waitFor(() => expect(f.session.status()).toMatchObject({ revision: 3, canUndo: false }));
    expect(await f.session.undo()).toBe(false);
  } finally {
    await f.session.close();
    f.doc.destroy();
  }
});
