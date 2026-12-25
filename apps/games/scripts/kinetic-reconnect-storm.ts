import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { loadPeer } from './kinetic-modes-load-peer.ts';

const STORMS = 6;

async function until(check: () => boolean, label: string) {
  for (const end = Date.now() + 15_000; !check(); await delay(20)) assert.ok(Date.now() < end, label);
}

/**
 * A full room loses its network and returns all at once, several times in a row. Nobody is refused,
 * everybody holds the same machine, and the room still takes edits. Local Worker only.
 */
export async function reconnectStorm(origin: string) {
  assert.equal(new URL(origin).hostname, '127.0.0.1', 'The reconnect storm runs only on a local Worker');
  const room = crypto.randomUUID().replaceAll('-', '').slice(0, 24);
  const peers = [await loadPeer(origin, room)];
  const [host] = peers;
  await until(() => !!host.design, 'first snapshot');
  host.send({ t: 'level', level: -1 });
  while (peers.length < 12) peers.push(await loadPeer(origin, room));
  const returnMs: number[] = [];
  try {
    for (let storm = 0; storm < STORMS; storm++) {
      for (const peer of peers) {
        peer.drop();
        peer.design = undefined;
      }
      const started = performance.now();
      await Promise.all(peers.map((peer) => peer.connect()));
      await until(() => peers.every((peer) => !!peer.design), 'every member has a snapshot after storm ' + storm);
      returnMs.push(Math.round(performance.now() - started));
      const author = peers[storm];
      const part = { id: 'storm-' + storm, kind: 'domino', x: 200 + storm * 120, y: 900, a: 0 };
      author.edit({ t: 'put', part });
      const arrived = () => peers.every((peer) => peer.design?.parts.some(({ id }) => id === part.id));
      await until(arrived, 'an edit reaches everyone after storm ' + storm);
      assert.equal(author.refused, 0);
    }
    assert.equal(new Set(peers.map((peer) => JSON.stringify(peer.design))).size, 1, 'Everybody holds the same machine');
    assert.equal(new Set(peers.map((peer) => peer.rev)).size, 1);
    console.log('KINETIC_RECONNECT_STORM ' + JSON.stringify({ members: peers.length, storms: STORMS, returnMs }));
  } finally {
    for (const peer of peers) peer.drop();
  }
}
