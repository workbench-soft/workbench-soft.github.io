import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function heavySoak(page: Page) {
  const report = await page.evaluate(async () => {
    const durationMs = 20000;
    const parts = Array.from({ length: 240 }, (_, i) => ({
      id: ('bench-' + i).padEnd(48, 'x'),
      kind: 'steel',
      x: (i % 20) * 100,
      y: Math.floor(i / 20) * 100,
      a: 0,
    }));
    const response = await fetch('/games/ws/machine-private/fork', {
      method: 'POST',
      body: JSON.stringify({ schemaVersion: 1, catalogVersion: 1, level: -1, design: { parts, links: [] } }),
    });
    if (response.status !== 201) throw new Error('Heavy scene import failed: ' + response.status);
    const { room } = await response.json();
    const url = new URL('/games/ws/machine-private/' + room, location.href);
    url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    type Peer = { socket: WebSocket; phase?: string; parts?: number; frames: string[] };
    const peers: Peer[] = [];
    const encoder = new TextEncoder();
    async function until(predicate: () => boolean, label: string) {
      const end = performance.now() + 15000;
      while (!predicate()) {
        if (performance.now() >= end) throw new Error('Heavy soak timed out: ' + label);
        await new Promise((resolve) => setTimeout(resolve, 25));
      }
    }
    try {
      for (let i = 0; i < 12; i++) {
        const socket = new WebSocket(url);
        const peer: Peer = { socket, frames: [] };
        peers.push(peer);
        socket.addEventListener('message', (event) => {
          const raw = String(event.data);
          const message = JSON.parse(raw);
          if (message.t === 'state') {
            peer.phase = message.phase;
            peer.parts = message.design.parts.length;
          } else if (message.t === 'frame') peer.frames.push(raw);
        });
        await until(() => peer.phase === 'edit' && peer.parts === 240, 'initial scene');
      }
      const owner = peers[0]!;
      owner.socket.send(JSON.stringify({ t: 'play' }));
      await until(() => peers.every((p) => p.phase === 'running'), 'running');
      const start = performance.now();
      await new Promise((resolve) => setTimeout(resolve, durationMs));
      owner.socket.send(JSON.stringify({ t: 'pause' }));
      await until(() => peers.every((p) => p.phase === 'paused'), 'paused');
      const elapsedMs = performance.now() - start;
      const bytes = owner.frames.reduce((sum, raw) => sum + encoder.encode(raw).byteLength, 0);
      return {
        parts: 240,
        peers: peers.length,
        frames: owner.frames.length,
        identical: peers.every(
          (p) => p.frames.length === owner.frames.length && p.frames.every((raw, i) => raw === owner.frames[i]),
        ),
        bytesPerSecond: Math.ceil((bytes * 1000) / elapsedMs),
        elapsedMs,
      };
    } finally {
      for (const { socket } of peers) socket.close();
    }
  });
  console.info('KINETIC_HEAVY_SOCKET_SOAK', JSON.stringify(report));
  assert.equal(report.peers, 12);
  assert.ok(report.frames >= 40, 'Sustained frame delivery');
  assert.ok(report.identical, 'All peers receive identical frame sequences');
  assert.ok(report.bytesPerSecond <= 64 * 1024, 'Mean frame payload stays within budget');
}
