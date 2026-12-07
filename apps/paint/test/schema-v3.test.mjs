import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import * as Y from 'yjs';

const member = '00000000-0000-4000-8000-000000000001';
const edit = '00000000-0000-4000-8000-000000000002';
const layer = 'a'.repeat(32);
const digest = 'b'.repeat(64);
const root = 'paint:corrections:v3';

test('isolated Worker package admits v3 corrections without a website installation', async (t) => {
  const dir = await mkdtemp(join(process.cwd(), '.schema-v3-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const outfile = join(dir, 'schema.mjs');
  await build({
    entryPoints: ['worker/schema-v3.ts'],
    outfile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    packages: 'external',
  });
  const { validateV3 } = await import(pathToFileURL(outfile).href);
  const doc = new Y.Doc();
  t.after(() => doc.destroy());
  const metadata = doc.getMap('paint:metadata:v2');
  metadata.set('header', { version: 1, width: 4, height: 2 });
  metadata.set('epoch', 1);
  const entry = new Y.Map();
  for (const [key, value] of Object.entries({
    name: 'Ink',
    visible: true,
    locked: false,
    opacity: 1,
    blend: 'source-over',
    asset: null,
    order: 0,
    deleted: false,
    createdBy: member,
    object: null,
  }))
    entry.set(key, value);
  doc.getMap('paint:layers:v2').set(layer, entry);
  doc.getMap(root).set('schema', 1);
  const values = Object.fromEntries(
    [
      'exposure',
      'brightness',
      'contrast',
      'highlights',
      'shadows',
      'whites',
      'blacks',
      'temperature',
      'tint',
      'saturation',
      'vibrance',
    ].map((key) => [key, key === 'exposure' ? 1 : 0]),
  );
  doc.getMap(root).set('layer:' + layer, {
    id: edit,
    author: member,
    stack: {
      version: 3,
      records: [
        {
          id: 'c'.repeat(32),
          enabled: true,
          recipe: { version: 1, strength: 100, values },
          mask: { format: 'alpha8-rgba-v1', asset: digest, x: 0, y: 0, width: 2, height: 2 },
        },
      ],
    },
  });
  const asset = { width: 2, height: 2, bytes: 16, createdAt: 1, pinned: false, kind: 'rgba' };
  assert.throws(() => validateV3(doc, {}, 1), /missing-or-mismatched-asset/);
  assert.throws(() => validateV3(doc, { [digest]: asset }, 2), /epoch-changed/);
  assert.equal(validateV3(doc, { [digest]: asset }, 1).refs.get(digest).width, 2);
  assert.throws(() => validateV3(doc, { [digest]: { ...asset, bytes: 4 } }, 1), /missing-or-mismatched-asset/);
});
