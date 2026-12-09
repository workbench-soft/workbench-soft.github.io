import { afterEach, describe, expect, it, vi } from 'vitest';
import { MachinePeers } from './machine-peers.ts';
import { activePeer, type Peer } from './machine-peer-access.ts';
import { BULK_EDIT_MESSAGE_LIMIT } from './machine-peer-message.ts';
import { INVALID_BURST, INVALID_CLOSE_CODE, INVALID_CLOSE_REASON, INVALID_REFILL_MS } from './machine-peer-junk.ts';

function peer() {
  let state: Peer = { id: 'socket', last: 0, cursor: 0, member: { participantId: 'a'.repeat(32), role: 'editor' } };
  const close = vi.fn<(code: number, reason: string) => void>();
  const ws = {
    readyState: 1,
    deserializeAttachment: () => structuredClone(state),
    serializeAttachment: (next: Peer) => {
      state = structuredClone(next);
    },
    send: vi.fn<(value: string) => void>(),
    close,
  } as unknown as WebSocket;
  const peers = new MachinePeers({ getWebSockets: () => [ws] } as unknown as DurableObjectState);
  return { peers, ws, close, state: () => state };
}

const junk = ['not json', '{"t":7}', '[]', 'null', '{}', '{"t":"step"}', new ArrayBuffer(8)];

afterEach(() => vi.restoreAllMocks());

describe('Invalid message budget per socket', () => {
  it('closes a socket that keeps sending rejected messages and ignores it afterwards', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000);
    const { peers, ws, close } = peer();
    for (let i = 0; i < INVALID_BURST; i++) expect(peers.parse(ws, junk[i % junk.length])).toBeUndefined();
    expect(close).not.toHaveBeenCalled();
    expect(peers.parse(ws, 'still junk')).toBeUndefined();
    expect(close).toHaveBeenCalledExactlyOnceWith(INVALID_CLOSE_CODE, INVALID_CLOSE_REASON);
    expect(activePeer(ws)).toBe(false);
    expect(peers.parse(ws, '{"t":"cursor","x":1,"y":1}')).toBeUndefined();
    expect(close).toHaveBeenCalledOnce();
  });

  it('refills over time so a client that recovers keeps its socket', () => {
    let now = 1000;
    vi.spyOn(Date, 'now').mockImplementation(() => now);
    const { peers, ws, close, state } = peer();
    for (let round = 0; round < 20; round++) {
      for (let i = 0; i < 4; i++) peers.parse(ws, junk[i]);
      now += 4 * INVALID_REFILL_MS;
    }
    expect(close).not.toHaveBeenCalled();
    expect(state().invalid?.tokens).toBeGreaterThan(INVALID_BURST - 5);
  });

  it('charges binary and oversized frames before any parsing', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000);
    const { peers, ws, state } = peer();
    const parse = vi.spyOn(JSON, 'parse');
    expect(peers.parse(ws, new ArrayBuffer(4))).toBeUndefined();
    expect(peers.parse(ws, 'x'.repeat(BULK_EDIT_MESSAGE_LIMIT + 1))).toBeUndefined();
    expect(parse).not.toHaveBeenCalled();
    expect(state().invalid?.tokens).toBe(INVALID_BURST - 2);
  });

  it('does not charge valid but throttled cursor messages', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000);
    const { peers, ws, close, state } = peer();
    for (let i = 0; i < INVALID_BURST * 3; i++) peers.parse(ws, '{"t":"cursor","x":1,"y":2}');
    expect(close).not.toHaveBeenCalled();
    expect(state().invalid).toBeUndefined();
  });
});
