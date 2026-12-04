import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import * as Y from 'yjs';

const compiled = await build({
  stdin: {
    contents: "export {Store} from './worker/store'; export {loadRetained} from './worker/generation-storage';",
    resolveDir: fileURLToPath(new URL('..', import.meta.url)),
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'neutral',
});
const { Store, loadRetained } = await import(
  'data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].contents).toString('base64')
);

function storage(entries) {
  return {
    reads: [],
    async get(key) {
      this.reads.push(key);
      if (!Array.isArray(key)) return entries.get(key);
      // Storage orders the returned keys lexically, independently of their requested revision order.
      return new Map(
        [...key]
          .sort()
          .filter((id) => entries.has(id))
          .map((id) => [id, entries.get(id)]),
      );
    },
  };
}

test('cold room load requests its delta log together and still detects missing revisions', async () => {
  const source = new Y.Doc();
  const record = { version: 1, revision: 63, logCount: 63, checkpointRevision: 0, snapshotBytes: 0, snapshotChunks: 0 };
  const entries = new Map([['room-v1', record]]);
  for (let revision = 1; revision <= record.revision; revision++) {
    const base = Y.encodeStateVector(source);
    source.getArray('colors').push([revision]);
    entries.set('delta:' + revision, Y.encodeStateAsUpdate(source, base));
  }
  const db = storage(entries);
  const { doc } = await new Store(db).load();
  assert.deepEqual(doc.getArray('colors').toArray(), source.getArray('colors').toArray());
  assert.equal(db.reads.length, 2);
  entries.delete('delta:23');
  await assert.rejects(new Store(db).load(), (err) => err.reason === 'corrupt-room');
  source.destroy();
  doc.destroy();
});

test('retained archives read bounded batches, including a partially filled last chunk', async () => {
  const source = new Y.Doc();
  const pixels = new Uint8Array(1024 * 1024).fill(47);
  source.getMap('layer').set('pixels', pixels);
  const bytes = Y.encodeStateAsUpdate(source);
  const chunkSize = 64 * 1024;
  const retained = { bytes: bytes.length, epoch: 8, chunks: Math.ceil(bytes.length / chunkSize) };
  const entries = new Map();
  for (let i = 0; i < retained.chunks; i++)
    entries.set('retained:8:' + i, bytes.slice(i * chunkSize, (i + 1) * chunkSize));
  const db = storage(entries);
  const doc = await loadRetained(db, retained);
  assert.deepEqual(doc.getMap('layer').get('pixels'), pixels);
  assert.deepEqual(
    db.reads.map((keys) => keys.length),
    [16, 1],
  );
  entries.delete('retained:8:1');
  await assert.rejects(loadRetained(db, retained), (err) => err.reason === 'corrupt-room');
  source.destroy();
  doc.destroy();
});
