import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { loadPeer, type LoadPeer } from './kinetic-modes-load-peer.ts';

// Twelve members act at once in one room per mode, and half of them drop out in the middle.
// Local only: node scripts/kinetic-modes-load.ts [seconds] [modes], with wrangler dev on the test origin.
const [seconds = '30', modes = 'free,roles,turns,competition'] = process.argv.slice(2);
const origin = process.env.KINETIC_TEST_ORIGIN ?? 'http://127.0.0.1:8787';
assert.equal(new URL(origin).hostname, '127.0.0.1', 'The mode load runs only on a local Worker');

async function until(check: () => boolean, label: string) {
  for (const end = Date.now() + 15_000; !check(); await delay(25)) assert.ok(Date.now() < end, label);
}

function act(peer: LoadPeer, index: number, step: number) {
  if (peer.busy() || !peer.design) return;
  const { mode } = peer;
  if (mode?.mode === 'competition' && step % 12 === index) return peer.send({ t: 'comp-attempt' });
  const id = `load-${index}-${step % 6}`;
  const there = peer.design.parts.some((part) => part.id === id);
  const spot = { x: 200 + index * 120, y: 200 + (step % 6) * 90 };
  const kind = mode?.roles?.assignments[peer.id]?.includes('electrician') ? 'sensor' : 'domino';
  peer.edit(there ? { t: 'delete', id } : { t: 'put', part: { id, kind, ...spot, a: 0 } });
}

async function load(mode: string) {
  const room = crypto.randomUUID().replaceAll('-', '').slice(0, 24);
  const peers = [await loadPeer(origin, room)];
  const [host] = peers;
  await until(() => !!host.design, 'first snapshot');
  host.send({ t: 'level', level: -1 });
  while (peers.length < 12) peers.push(await loadPeer(origin, room));
  if (mode !== 'free') {
    host.send({ t: 'mode-select', mode, turnSeconds: 0, runPolicy: 'everyone', buildSeconds: 0 });
    await until(() => peers.every((peer) => peer.mode?.phase === 'lobby'), 'lobby');
    for (const peer of peers) peer.send({ t: 'mode-ready', ready: true });
    await until(() => host.mode!.players.every((player) => player.ready), 'all ready');
    host.send({ t: 'mode-start' });
    await until(() => peers.every((peer) => peer.mode?.mode === mode && peer.mode.phase === 'playing'), 'round start');
  }
  const steps = (Number(seconds) * 1000) / 250;
  for (let step = 0; step < steps; step++) {
    peers.forEach((peer, index) => act(peer, index, step));
    if (step === Math.floor(steps / 2)) {
      for (const peer of peers.slice(6)) peer.drop();
      await delay(500);
      await Promise.all(peers.slice(6).map((peer) => peer.connect()));
    }
    await delay(250);
  }
  await until(() => peers.every((peer) => !peer.busy()), 'every edit settles');
  await until(() => peers.every((p) => !p.mode?.competition?.pending.length), 'every attempt is checked');
  await delay(500);
  // Every machine is empty again after an even number of rounds, so each competitor leaves one own part.
  if (mode === 'competition') {
    peers.forEach((peer, i) =>
      peer.edit({ t: 'put', part: { id: 'last', kind: 'domino', x: 200 + i * 120, y: 900, a: 0 } }),
    );
    await until(() => peers.every((peer) => !peer.busy()), 'the last part settles');
    await delay(200);
  }
  const boards = new Set(peers.map((peer) => JSON.stringify(peer.design)));
  if (mode === 'competition') assert.equal(boards.size, 12, 'Competitors build separate machines');
  else assert.equal(boards.size, 1, 'Every member holds the same machine');
  assert.equal(new Set(peers.map((peer) => JSON.stringify(peer.mode))).size, 1, 'Every member holds the same round');
  const settle = peers.flatMap((peer) => peer.settleMs).toSorted((a, b) => a - b);
  const sum = (key: 'accepted' | 'refused') => peers.reduce((total, peer) => total + peer[key], 0);
  const turns = host.mode?.turn?.turnId;
  if (turns) assert.ok(turns - 1 >= sum('accepted'), 'An accepted edit takes exactly one turn');
  const attempts = host.mode?.competition?.competitors.reduce((total, one) => total + one.attempts, 0);
  const p95SettleMs = Math.round(settle[Math.floor(settle.length * 0.95)]);
  for (const peer of peers) peer.drop();
  return { mode, members: 12, accepted: sum('accepted'), refused: sum('refused'), turns, attempts, p95SettleMs };
}

const results = await Promise.all(modes.split(',').map(load));
for (const result of results) console.log('KINETIC_MODE_LOAD ' + JSON.stringify(result));
