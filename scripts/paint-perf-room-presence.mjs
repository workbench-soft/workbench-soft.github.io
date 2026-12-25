import { setTimeout as delay } from 'node:timers/promises';
import { round } from './paint-perf-stats.mjs';

// The longest stroke preview the editor sends: 128 points.
const presence = (sequence) => ({
  version: 1,
  user: { name: 'Editor with a name', color: '#aabbcc' },
  tool: 'brush',
  cursor: { x: sequence, y: 5.25 },
  selection: null,
  stroke: {
    id: 1,
    tool: 'brush',
    width: 40,
    color: '#aabbcc',
    opacity: 1,
    points: Array.from({ length: 128 }, (_, index) => ({ x: 100.25 + index * 8.5, y: 200.75 + index * 3.25 })),
  },
});

async function move(peers, perSecond, seconds) {
  for (const peer of peers) peer.received.length = 0;
  const sent = peers.map(() => []);
  const start = performance.now();
  const count = perSecond * seconds;
  for (let step = 0; step < count; step++) {
    await delay(Math.max(0, start + (step * 1000) / perSecond - performance.now()));
    for (const [index, peer] of peers.entries()) {
      sent[index].push(performance.now());
      peer.send({ v: 1, type: 'presence', presence: presence(step) });
    }
  }
  const elapsed = (performance.now() - start) / 1000;
  await delay(500);
  return { sent, elapsed };
}

// Each peer moves at the rate the editor uses, 1 message per 50 ms, and each peer watches the others.
export async function measurePresence(peers, seconds = 10) {
  const { sent, elapsed } = await move(peers, 20, seconds);
  const latencies = [];
  const perPeer = peers.map((peer) => {
    const messages = peer.received.filter(({ message }) => message.type === 'presence');
    for (const { at, message } of messages) {
      const sender = peers.findIndex((other) => other.id === message.member.id);
      if (message.presence) latencies.push(at - sent[sender][message.presence.cursor.x]);
    }
    return { count: messages.length, bytes: messages.reduce((sum, item) => sum + item.bytes, 0) };
  });
  const expected = sent[0].length * peers.length;
  return {
    peers: peers.length,
    messageBytes: Math.round(perPeer[0].bytes / perPeer[0].count),
    delivered: round(Math.min(...perPeer.map((item) => item.count)) / expected),
    perPeerPerSecond: round(perPeer[0].count / elapsed),
    perPeerKBPerSecond: round(perPeer[0].bytes / elapsed / 1000),
    latencyMs: latencies,
  };
}

// A client that ignores its own limit. The Worker allows a burst of 25, then 20 per second.
export async function measureFlood(peers, seconds = 5) {
  await delay(2000);
  const [flooder, watcher] = peers;
  watcher.received.length = 0;
  const { sent, elapsed } = await move([flooder], 200, seconds);
  const relayed = watcher.received.filter(({ message }) => message.type === 'presence').length;
  return { sent: sent[0].length, relayed, allowed: Math.ceil(25 + 20 * elapsed) + 1, seconds: round(elapsed) };
}
