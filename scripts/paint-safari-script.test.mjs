import assert from 'node:assert/strict';
import test from 'node:test';
import { createContext, runInContext } from 'node:vm';
import { callPage, openSession } from './paint-safari-session.mjs';
import { pageInput } from './paint-safari-input.mjs';
import { safariTab } from './paint-safari-tab.mjs';

test('a touch drag lifts between pauses without changing mouse timing', async () => {
  for (const pointer of ['touch', 'mouse']) {
    const sent = [];
    const { mouse } = pageInput({ post: (_, body) => sent.push(body) }, { pointer });
    await mouse.move(10, 20);
    await mouse.down();
    await mouse.move(80, 20);
    await mouse.up();
    assert.equal(sent.length, 1);
    const [{ actions }] = sent[0].actions;
    const end = pointer === 'touch' ? ['pause', 'pointerUp', 'pause'] : ['pointerUp'];
    assert.deepEqual(
      actions.map((a) => a.type),
      ['pointerMove', 'pointerDown', 'pointerMove', ...end],
    );
    for (const action of actions) if (action.type === 'pause') assert.ok(action.duration > 0);
  }
});

function limitedDriver() {
  const page = createContext();
  const limit = 24_000;
  return {
    run: (script) => runInContext(script, page),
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

test('the iPhone audit library is loaded across the bounded WebDriver bridge', async () => {
  const session = limitedDriver();
  session.run(`globalThis.document = {
    createElement: () => ({ remove() {} }),
    head: { append: ({ textContent }) => (0, eval)(textContent) },
  };`);
  const tab = safariTab({ session, call: (work, ...args) => callPage(session, work, args) });
  const expression = `globalThis.axe = { run: () => 7 }; /* ${'a'.repeat(500_000)} */`;
  await tab.send('Runtime.evaluate', { expression });
  assert.equal(await tab.evaluate(() => globalThis.axe.run()), 7);
  assert.equal(session.transfers(), 0);
});

test('a lost WebDriver reply names the command and stops the unusable session', async (t) => {
  const requests = [];
  t.mock.method(globalThis, 'fetch', (url) => {
    const path = new URL(url).pathname;
    requests.push(path);
    if (path === '/session') return Promise.resolve(Response.json({ value: { sessionId: 'test-session' } }));
    if (path.endsWith('/timeouts')) return Promise.resolve(Response.json({ value: null }));
    return Promise.reject(new DOMException('The driver timed out', 'TimeoutError'));
  });
  const session = await openSession('http://driver.test', {});
  await assert.rejects(session.post('/execute/async', {}), /POST \/session\/execute\/async: The driver timed out/);
  await assert.rejects(session.get('/screenshot'), /POST \/session\/execute\/async: The driver timed out/);
  assert.deepEqual(requests, ['/session', '/session/test-session/timeouts', '/session/test-session/execute/async']);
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
