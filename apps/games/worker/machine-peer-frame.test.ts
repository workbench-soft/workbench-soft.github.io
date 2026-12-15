import { describe, expect, it, vi } from 'vitest';
import { activePeer, type Peer } from './machine-peer-access.ts';
import { acceptFrameAck, sendPeerMessage } from './machine-peer-frame.ts';
import { MAX_UNACKED_FRAMES } from './machine-frame-window.ts';

function socket(negotiated: boolean) {
  let peer: Peer = {
    id: 'peer',
    last: 0,
    cursor: 0,
    ...(negotiated ? { frameWindow: { sent: 0, acknowledged: 0 } } : {}),
  };
  const send = vi.fn<(message: string) => void>();
  const close = vi.fn<(code?: number, reason?: string) => void>();
  const ws = {
    readyState: 1,
    send,
    close,
    serializeAttachment: (value: Peer) => (peer = structuredClone(value)),
    deserializeAttachment: () => structuredClone(peer),
  } as unknown as WebSocket;
  return { ws, send, close, state: () => peer };
}

describe('Kinetic frame acknowledgement window', () => {
  it('disconnects a stalled consumer while healthy and legacy peers continue', () => {
    const stalled = socket(true);
    const healthy = socket(true);
    const legacy = socket(false);
    const frame = JSON.stringify({ t: 'frame', live: [] });
    for (let count = 1; count <= 40; count++) {
      if (activePeer(stalled.ws)) sendPeerMessage(stalled.ws, frame, true);
      sendPeerMessage(healthy.ws, frame, true);
      sendPeerMessage(legacy.ws, frame, true);
      if (count % 4 === 0) acceptFrameAck(healthy.ws, healthy.state(), { count });
    }
    expect(stalled.send).toHaveBeenCalledTimes(MAX_UNACKED_FRAMES);
    expect(stalled.close).toHaveBeenCalledExactlyOnceWith(1013, 'Frame acknowledgement stalled');
    expect(stalled.state().revoked).toBe(true);
    expect(healthy.send).toHaveBeenCalledTimes(40);
    expect(healthy.state().frameWindow).toEqual({ sent: 40, acknowledged: 40 });
    expect(healthy.close).not.toHaveBeenCalled();
    expect(legacy.send).toHaveBeenCalledTimes(40);
    expect(legacy.close).not.toHaveBeenCalled();
  });

  it('rejects invalid, stale and future cumulative acknowledgements', () => {
    const peer = socket(true);
    const frame = JSON.stringify({ t: 'frame', live: [] });
    for (let i = 0; i < 8; i++) sendPeerMessage(peer.ws, frame, true);
    for (const count of [9, 0, 1.5, NaN, Infinity, '8', undefined]) acceptFrameAck(peer.ws, peer.state(), { count });
    expect(peer.state().frameWindow?.acknowledged).toBe(0);
    acceptFrameAck(peer.ws, peer.state(), { count: 8 });
    expect(peer.state().frameWindow?.acknowledged).toBe(8);
    acceptFrameAck(peer.ws, peer.state(), { count: 4 });
    expect(peer.state().frameWindow?.acknowledged).toBe(8);
  });
});
