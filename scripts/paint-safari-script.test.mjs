import assert from 'node:assert/strict';
import test from 'node:test';
import { createContext, runInContext } from 'node:vm';
import { callPage } from './paint-safari-session.mjs';

function limitedDriver() {
  const page = createContext();
  const limit = 24_000;
  return {
    transfers: () => runInContext('globalThis.paintWebDriverTransfers?.size ?? 0', page),
    async post(path, request) {
      const wire = JSON.stringify(request);
      assert.ok(Buffer.byteLength(wire) <= limit, 'WebDriver can receive the request');
      const { script, args } = JSON.parse(wire);
      const execute = runInContext(`(function () { ${script} })`, page);
      const result = path === '/execute/async' ? await new Promise((done) => execute(...args, done)) : execute(...args);
      const reply = JSON.stringify(result ?? null);
      assert.ok(Buffer.byteLength(reply) <= limit, 'WebDriver can return the result');
      return JSON.parse(reply);
    },
  };
}

test('large project files and canvas snapshots cross WebDriver without losing bytes', async () => {
  const session = limitedDriver();
  const project = 'A+/0123456789='.repeat(12_000);
  const canvas = Array.from({ length: 48_000 }, (_, index) => String.fromCharCode(index % 256)).join('');
  const label = '写真 🎨'.repeat(3000);
  const [snapshot, title] = await Promise.all([
    callPage(session, (file, art) => ({ file, art, length: file.length }), [project, canvas]),
    callPage(session, (name) => name, [label]),
  ]);
  assert.deepEqual(snapshot, { file: project, art: canvas, length: project.length });
  assert.equal(title, label);
  assert.equal(session.transfers(), 0);
});

test('small results, undefined and page errors keep their existing meanings', async () => {
  const session = limitedDriver();
  assert.equal(await callPage(session, (n) => n + 1, [41]), 42);
  assert.equal(await callPage(session, () => {}), undefined);
  await assert.rejects(
    callPage(session, () => {
      throw new Error('paint failed');
    }),
    /paint failed/,
  );
  assert.equal(session.transfers(), 0);
});
