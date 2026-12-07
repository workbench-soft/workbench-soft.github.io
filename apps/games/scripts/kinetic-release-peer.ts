import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import type { RunControlView } from '../src/shared/machine-run-control-command.ts';

type Message = {
  t: string;
  phase?: string;
  level?: number;
  runId?: string;
  runControl?: RunControlView;
  count?: number;
  live?: unknown[];
  frameAck?: boolean;
};

export type SmokePeer = ReturnType<typeof openPeer>;

export async function until(peers: SmokePeer[], check: () => boolean, label: string) {
  const end = Date.now() + 15000;
  while (!check()) {
    for (const peer of peers) assert.ok(!peer.failure, 'Room socket failed: ' + peer.failure);
    assert.ok(Date.now() < end, 'Room smoke timed out: ' + label);
    await delay(25);
  }
}

export function openPeer(endpoint: URL) {
  const socket = new WebSocket(endpoint);
  const peer = {
    socket,
    state: undefined as Message | undefined,
    count: 0,
    frames: 0,
    failure: '',
    send: (t: string, extra = {}) => socket.send(JSON.stringify({ t, ...extra })),
  };
  let negotiated = false;
  socket.addEventListener('error', () => (peer.failure = 'transport error'));
  socket.addEventListener('close', (event) => (peer.failure = 'closed (' + event.code + ')'));
  socket.addEventListener('message', (event) => {
    try {
      const message = JSON.parse(String(event.data)) as Message;
      if (message.t === 'welcome') negotiated = message.frameAck === true;
      if (message.t === 'state') {
        peer.state = message;
        if (typeof message.count === 'number') peer.count = message.count;
      }
      if (message.t === 'peers') peer.count = message.count ?? 0;
      if (message.t === 'frame') {
        peer.frames++;
        if (negotiated && peer.frames % 4 === 0) peer.send('frame-ack', { count: peer.frames });
      }
    } catch {
      peer.failure = 'invalid message';
      socket.close();
    }
  });
  return peer;
}
