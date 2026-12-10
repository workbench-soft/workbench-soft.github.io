import { markPeerClosing, type Peer } from './machine-peer-access.ts';

// A client may send a few stale or malformed messages after an update; a stream of them is abuse.
export const INVALID_BURST = 32;
export const INVALID_REFILL_MS = 250;
export const INVALID_CLOSE_CODE = 1008;
export const INVALID_CLOSE_REASON = 'invalid-message-budget-exhausted';

export type InvalidBucket = { at: number; tokens: number };

/** Charges one rejected message and closes the socket once its budget is spent. Returns nothing. */
export function chargeInvalid(ws: WebSocket, peer: Peer, now: number): undefined {
  const last = peer.invalid ?? { at: now, tokens: INVALID_BURST };
  const refill = Math.max(0, now - last.at) / INVALID_REFILL_MS;
  const tokens = Math.min(INVALID_BURST, last.tokens + refill) - 1;
  peer.invalid = { at: now, tokens };
  ws.serializeAttachment(peer);
  if (tokens >= 0) return;
  markPeerClosing(ws);
  try {
    ws.close(INVALID_CLOSE_CODE, INVALID_CLOSE_REASON);
  } catch {
    // The socket is already ignored; the runtime finishes the close.
  }
}
