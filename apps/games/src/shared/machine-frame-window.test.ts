import { describe, expect, it, vi } from 'vitest';
import { MachinePeers } from '../../worker/machine-peers.ts';
import type { Peer } from '../../worker/machine-peer-access.ts';
import { MAX_UNACKED_FRAMES, acknowledgeFrame, reserveFrame } from '../../worker/machine-frame-window.ts';

function socket(negotiated: boolean, viewer = false) {
  let peer: Peer = {
    id: 'test',
    last: 0,
    cursor: 0,
    tokens: 8,
    ...(viewer ? { member: { participantId: 'viewer', role: 'viewer' as const } } : {}),
    ...(negotiated ? { frameWindow: { sent: 0, acknowledged: 0 } } : {}),
  };
  const send = vi.fn<(value: string) => void>();
  const close = vi.fn<(code: number, reason: string) => void>();
  const ws = {
    readyState: 1,
    send,
    close,
    deserializeAttachment: () => structuredClone(peer),
    serializeAttachment: (value: Peer) => {
      peer = structuredClone(value);
    },
  } as unknown as WebSocket;
  return { ws, send, close, state: () => peer };
}

describe('Kinetic per-connection frame credits', () => {
  it('rejects future, invalid and replayed acknowledgement counts', () => {
    const window = { sent: 8, acknowledged: 4 };
    for (const count of [9, 4, 3, -1, 5.5, NaN, Infinity, '8', undefined])
      expect(acknowledgeFrame(window, count)).toBe(false);
    expect(window.acknowledged).toBe(4);
    expect(acknowledgeFrame(window, 8)).toBe(true);
    expect(window.acknowledged).toBe(8);
    const full = { sent: MAX_UNACKED_FRAMES, acknowledged: 0 };
    expect(reserveFrame(full)).toBe(false);
  });

  it('disconnects only the stalled socket, retains legacy clients and permits viewer ACKs', () => {
    const stalled = socket(true);
    const healthy = socket(true, true);
    const legacy = socket(false);
    const ctx = { getWebSockets: () => [stalled.ws, healthy.ws, legacy.ws] } as unknown as DurableObjectState;
    const peers = new MachinePeers(ctx);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const ackResults: unknown[] = [];
      for (let count = 1; count <= 40; count++) {
        const room = count === 32 ? new MachinePeers(ctx) : peers;
        room.broadcast({ t: 'frame', live: [] });
        if (count % 4 === 0)
          ackResults.push(room.parse(healthy.ws, JSON.stringify({ t: 'frame-ack', count })));
      }
      expect(ackResults).toEqual(Array.from({ length: 10 }, () => undefined));
      expect(stalled.send).toHaveBeenCalledTimes(30);
      expect(stalled.close).toHaveBeenCalledExactlyOnceWith(1013, 'Frame acknowledgement stalled');
      expect(stalled.state().revoked).toBe(true);
      expect(healthy.send).toHaveBeenCalledTimes(40);
      expect(healthy.close).not.toHaveBeenCalled();
      expect(healthy.state().tokens).toBe(8);
      expect(healthy.state().frameWindow).toEqual({ sent: 40, acknowledged: 40 });
      expect(legacy.send).toHaveBeenCalledTimes(40);
      expect(legacy.close).not.toHaveBeenCalled();
      expect(peers.sockets()).toEqual([healthy.ws, legacy.ws]);
    } finally {
      warn.mockRestore();
    }
  });
});
