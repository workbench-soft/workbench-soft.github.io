import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function loadSmoke(page: Page) {
  const report = await page.evaluate(async () => {
    type Message = { t: string; frame?: number; level?: number; phase?: string; count?: number };
    const url = new URL('/games/ws/machine/' + crypto.randomUUID().replaceAll('-', '').slice(0, 24), location.href);
    url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const peers: { socket: WebSocket; messages: Message[] }[] = [];
    async function until(predicate: () => boolean, label: string) {
      const end = performance.now() + 15000;
      while (!predicate()) {
        if (performance.now() >= end) throw new Error('Load smoke timed out: ' + label);
        await new Promise((resolve) => setTimeout(resolve, 25));
      }
    }
    async function join() {
      const socket = new WebSocket(url);
      const peer = { socket, messages: [] as Message[] };
      peers.push(peer);
      socket.addEventListener('message', (event) => peer.messages.push(JSON.parse(String(event.data))));
      await until(() => peer.messages.some((m) => m.t === 'state'), 'initial state');
      return peer;
    }
    try {
      const owner = await join();
      const counts: number[] = [];
      for (const size of [2, 4, 12]) {
        while (peers.length < size) await join();
        await until(() => owner.messages.some((m) => m.t === 'peers' && m.count === size), 'peer count ' + size);
        counts.push(size);
      }
      owner.socket.send(JSON.stringify({ t: 'level', level: -1 }));
      await until(() => peers.every((p) => p.messages.some((m) => m.t === 'state' && m.level === -1)), 'sandbox');
      owner.socket.send(JSON.stringify({ t: 'play' }));
      await until(() => peers.every((p) => p.messages.filter((m) => m.t === 'frame').length >= 10), 'frame fanout');
      const firstFrames = peers.map((p) => p.messages.filter((m) => m.t === 'frame').slice(0, 10));
      const dropped = peers.pop()!;
      dropped.socket.close();
      await until(() => owner.messages.at(-1)?.count === 11 || dropped.socket.readyState === WebSocket.CLOSED, 'close');
      await until(() => owner.messages.some((m) => m.t === 'peers' && m.count === 11), 'disconnect fanout');
      const resumed = await join();
      const resumedRunning = resumed.messages.some((m) => m.t === 'state' && m.phase === 'running');
      await until(() => resumed.messages.some((m) => m.t === 'frame'), 'rejoined frames');
      owner.socket.send(JSON.stringify({ t: 'reset' }));
      await until(() => peers.every((p) => p.messages.at(-1)?.phase === 'edit'), 'reset fanout');
      return { counts, firstFrames, resumedRunning };
    } finally {
      for (const { socket } of peers) socket.close();
    }
  });
  assert.deepEqual(report.counts, [2, 4, 12]);
  for (const frames of report.firstFrames) assert.deepEqual(frames, report.firstFrames[0]);
  assert.equal(report.resumedRunning, true);
  console.log('Kinetic load smoke passed: 2/4/12 sockets, identical frames, reconnect and reset.');
}
