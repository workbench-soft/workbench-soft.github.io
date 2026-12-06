import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function loadSmoke(page: Page) {
  const report = await page.evaluate(async () => {
    type Message = { t: string; frame?: number; level?: number; phase?: string; count?: number; frameAck?: boolean };
    const url = new URL('/games/ws/machine/' + crypto.randomUUID().replaceAll('-', '').slice(0, 24), location.href);
    url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const peers: { socket: WebSocket; messages: Message[]; closeCode: number }[] = [];
    const timeoutMs = 15000;
    async function until(predicate: () => boolean, label: string) {
      const end = performance.now() + timeoutMs;
      while (!predicate()) {
        if (performance.now() >= end) throw new Error('Load smoke timed out: ' + label);
        await new Promise((resolve) => setTimeout(resolve, 25));
      }
    }
    async function join(mode: 'legacy' | 'healthy' | 'stalled' = 'healthy') {
      const endpoint = new URL(url);
      if (mode !== 'legacy') endpoint.searchParams.set('frameAck', '1');
      const socket = new WebSocket(endpoint);
      const peer = { socket, messages: [] as Message[], closeCode: 0 };
      peers.push(peer);
      let frames = 0;
      socket.addEventListener('close', (event) => (peer.closeCode = event.code));
      socket.addEventListener('message', (event) => {
        const message: Message = JSON.parse(String(event.data));
        peer.messages.push(message);
        if (mode === 'healthy' && message.t === 'frame' && ++frames % 4 === 0) {
          socket.send(JSON.stringify({ t: 'frame-ack', count: frames }));
        }
      });
      await until(() => peer.messages.some((m) => m.t === 'state'), 'initial state');
      return peer;
    }
    try {
      const owner = await join();
      const legacy = await join('legacy');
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
      dropped.socket.close(1000, 'Load smoke reconnect');
      await until(() => owner.messages.some((m) => m.t === 'peers' && m.count === 11), 'disconnect fanout');
      const stalled = await join('stalled');
      const negotiated = stalled.messages.some((m) => m.t === 'welcome' && m.frameAck === true);
      await until(() => stalled.closeCode !== 0, 'stalled consumer close');
      peers.pop();
      const stalledFrames = stalled.messages.filter((m) => m.t === 'frame').length;
      const healthyFrames = owner.messages.filter((m) => m.t === 'frame').length;
      await until(() => owner.messages.filter((m) => m.t === 'frame').length > healthyFrames, 'healthy continuation');
      const legacyOpen = legacy.socket.readyState === WebSocket.OPEN;
      const resumed = await join();
      const resumedRunning = resumed.messages.some((m) => m.t === 'state' && m.phase === 'running');
      await until(() => resumed.messages.some((m) => m.t === 'frame'), 'rejoined frames');
      owner.socket.send(JSON.stringify({ t: 'reset' }));
      await until(() => peers.every((p) => p.messages.at(-1)?.phase === 'edit'), 'reset fanout');
      return {
        counts,
        firstFrames,
        resumedRunning,
        negotiated,
        closeCode: stalled.closeCode,
        stalledFrames,
        legacyOpen,
      };
    } finally {
      for (const { socket } of peers) socket.close();
    }
  });
  assert.deepEqual(report.counts, [2, 4, 12]);
  for (const frames of report.firstFrames) assert.deepEqual(frames, report.firstFrames[0]);
  assert.equal(report.resumedRunning, true);
  assert.equal(report.negotiated, true);
  assert.equal(report.closeCode, 1013);
  assert.equal(report.stalledFrames, 30);
  assert.equal(report.legacyOpen, true);
  console.log(
    'Kinetic load smoke passed: 2/4/12 sockets, stalled-client isolation, legacy compatibility and reconnect.',
  );
}
