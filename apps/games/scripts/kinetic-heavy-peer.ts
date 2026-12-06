import assert from 'node:assert/strict';
import type { Page } from 'playwright';

type Capture = {
  socket: WebSocket;
  participant?: string;
  negotiated: boolean;
  phase?: string;
  parts?: number;
  runId?: string;
  frames: string[];
  count: number;
  started?: number;
  finished?: number;
  failure?: string;
};
type SoakWindow = Window & { kineticSoak?: Capture[] };

export async function openSoakSockets(page: Page, endpoint: string, participant: string) {
  await page.evaluate((path) => {
    const url = new URL(path, location.href);
    url.protocol = 'ws:';
    url.searchParams.set('frameAck', '1');
    const captures: Capture[] = [];
    (window as SoakWindow).kineticSoak = captures;
    for (let i = 0; i < 2; i++) {
      const socket = new WebSocket(url);
      const peer: Capture = { socket, frames: [], count: 0, negotiated: false };
      captures.push(peer);
      socket.addEventListener('error', () => (peer.failure = 'transport error'));
      socket.addEventListener('close', (event) => (peer.failure = 'closed (' + event.code + ')'));
      socket.addEventListener('message', (event) => {
        try {
          const raw = String(event.data);
          const message = JSON.parse(raw);
          if (message.t === 'welcome') {
            peer.participant = message.member?.participantId;
            peer.negotiated = message.frameAck === true;
          } else if (message.t === 'state') {
            peer.phase = message.phase;
            peer.parts = message.design.parts.length;
            peer.runId = message.runId;
            if (peer.phase === 'running') peer.started ??= performance.now();
            if (peer.phase === 'paused') peer.finished ??= performance.now();
          } else if (message.t === 'frame') {
            if (peer.started !== undefined && peer.finished === undefined) {
              if (peer.frames.length >= 400) throw new Error('Unexpected frame count');
              peer.frames.push(raw);
            }
            if (peer.negotiated && ++peer.count % 4 === 0)
              socket.send(JSON.stringify({ t: 'frame-ack', count: peer.count }));
          }
        } catch {
          peer.failure = 'invalid frame or snapshot';
          socket.close();
        }
      });
    }
  }, endpoint);
  await waitSoakPhase(page, 'edit');
  const identities = await page.evaluate(() =>
    (window as SoakWindow).kineticSoak!.map((p) => ({ participant: p.participant, negotiated: p.negotiated })),
  );
  assert.deepEqual(
    identities,
    Array.from({ length: 2 }, () => ({ participant, negotiated: true })),
  );
}

export async function waitSoakPhase(page: Page, expectedPhase: string) {
  try {
    await page.waitForFunction(
    (phase) => {
      const peers = (window as SoakWindow).kineticSoak ?? [];
      return (
        peers.some((p) => p.failure) || (peers.length === 2 && peers.every((p) => p.phase === phase && p.parts === 240))
      );
    },
    expectedPhase,
    { timeout: 15000, polling: 50 },
    );
  } catch (error) {
    const peers = await page.evaluate(() =>
      (window as SoakWindow).kineticSoak?.map(({ phase, parts, count, failure, runId }) => ({
        phase, parts, count, failure, runId,
      })),
    );
    throw new Error(`Expected ${expectedPhase} in both soak sockets: ${JSON.stringify(peers)}`, { cause: error });
  }
  const result = await page.evaluate(() => (window as SoakWindow).kineticSoak!.map((p) => p.failure ?? null));
  assert.deepEqual(result, [null, null]);
}

export function commandSoak(page: Page, command: 'play' | 'pause') {
  return page.evaluate((t) => (window as SoakWindow).kineticSoak![0].socket.send(JSON.stringify({ t })), command);
}

export function soakEvidence(page: Page) {
  return page.evaluate(() =>
    (window as SoakWindow).kineticSoak!.map(({ frames, started, finished, runId, failure }) => ({
      frames,
      started,
      finished,
      runId,
      failure,
    })),
  );
}
