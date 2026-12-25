import assert from 'node:assert/strict';
import { cloneDoc, successful, unb64, Y } from '../apps/paint/test/helpers.mjs';
import { roots } from '../apps/paint/test/v2-helpers.mjs';
import { round } from './paint-perf-stats.mjs';

// The sender lost the answer and repeats the same request. The room must not store it twice.
export async function measureRetry(room, { body, ack, turn }) {
  const start = performance.now();
  room.peers[turn].send(body);
  const repeated = await room.peers[turn].wait((message) => message.type === 'ack' && message.id === body.id);
  assert.equal(repeated.revision, ack.revision, 'a repeated request keeps its revision');
  return round(performance.now() - start);
}

export async function measureReplay(room, runs) {
  const { service, f, doc } = room;
  const download = [];
  const rebuild = [];
  let bytes = 0;
  for (let run = 0; run < runs; run++) {
    await service.restart();
    const start = performance.now();
    const state = await successful(await service.request(f.path + '/state', { token: f.ownerToken }));
    const loaded = performance.now();
    const restored = cloneDoc(state);
    const strokes = restored.getArray(roots.raster).toArray();
    const done = performance.now();
    assert.equal(strokes.length, doc.getArray(roots.raster).length, 'replay returns each stroke');
    assert.deepEqual(Y.encodeStateVector(restored), Y.encodeStateVector(doc), 'replay returns the same document');
    bytes = unb64(state.update).length;
    download.push(loaded - start);
    rebuild.push(done - loaded);
    restored.destroy();
  }
  return {
    strokes: doc.getArray(roots.raster).length,
    documentMB: round(bytes / 1e6),
    coldStateMs: download,
    rebuildMs: rebuild,
  };
}
