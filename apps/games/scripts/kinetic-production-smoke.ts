import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

type Message = { t: string; phase?: string; level?: number; runId?: string; count?: number; live?: unknown[] };
const origin = process.env.KINETIC_TEST_ORIGIN ?? 'http://127.0.0.1:8787';
const page = await fetch(new URL('/games/kinetic/', origin), { signal: AbortSignal.timeout(10000) });
assert.ok(page.ok, 'Kinetic HTTP page');
const html = await page.text();
const asset = html.match(/\/games\/_astro\/[^"'\s]+\.js/)?.[0];
assert.ok(asset, 'Production page references compiled JavaScript');
const script = await fetch(new URL(asset, origin), { signal: AbortSignal.timeout(10000) });
assert.ok(script.ok, 'Compiled JavaScript served');
await script.arrayBuffer();

const endpoint = new URL('/games/ws/machine/' + crypto.randomUUID().replaceAll('-', '').slice(0, 24), origin);
endpoint.protocol = endpoint.protocol === 'https:' ? 'wss:' : 'ws:';
const sockets: WebSocket[] = [];

async function until(predicate: () => boolean, label: string) {
  const end = Date.now() + 10000;
  while (!predicate()) {
    assert.ok(Date.now() < end, 'Kinetic smoke timed out: ' + label);
    await delay(25);
  }
}

async function join() {
  const socket = new WebSocket(endpoint);
  sockets.push(socket);
  const messages: Message[] = [];
  socket.addEventListener('message', (event) => messages.push(JSON.parse(String(event.data))));
  await until(() => messages.some((m) => m.t === 'state'), 'initial snapshot');
  return { socket, messages, state: () => messages.findLast((m) => m.t === 'state') };
}

try {
  const a = await join();
  const b = await join();
  await until(() => a.messages.some((m) => m.t === 'peers' && m.count === 2), 'two sockets');
  a.socket.send(JSON.stringify({ t: 'level', level: -1 }));
  await until(() => a.state()?.level === -1 && b.state()?.level === -1, 'shared sandbox');
  a.socket.send(JSON.stringify({ t: 'play' }));
  await until(() => a.messages.some((m) => m.t === 'frame') && b.messages.some((m) => m.t === 'frame'), 'frames');
  a.socket.send(JSON.stringify({ t: 'pause' }));
  await until(() => a.state()?.phase === 'paused' && b.state()?.phase === 'paused', 'pause');
  const paused = a.state();
  assert.ok(paused?.runId, 'Run identity');
  assert.ok(paused.live?.length, 'Paused authoritative bodies');
  assert.deepEqual(b.state()?.live, paused.live, 'Peers agree on paused poses');
  b.socket.close(1000);
  await until(() => a.messages.slice(-4).some((m) => m.t === 'peers' && m.count === 1), 'disconnect');
  const resumed = await join();
  assert.equal(resumed.state()?.phase, 'paused');
  assert.equal(resumed.state()?.runId, paused.runId);
  assert.deepEqual(resumed.state()?.live, paused.live, 'Reconnect restores identical paused poses');
  a.socket.send(JSON.stringify({ t: 'reset' }));
  await until(() => a.state()?.phase === 'edit' && resumed.state()?.phase === 'edit', 'reset');
  assert.equal(a.state()?.runId, undefined, 'Reset clears run identity');
  assert.deepEqual(a.state()?.live, resumed.state()?.live, 'Reset synchronizes poses');
  console.info('KINETIC_RELEASE_SMOKE', JSON.stringify({ origin, http: true, asset: true, sockets: 2, resume: true }));
} finally {
  for (const socket of sockets) socket.close();
}
