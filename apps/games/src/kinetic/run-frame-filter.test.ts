import { describe, expect, it, vi } from 'vitest';
import type { EditorState } from './state.ts';
import { acceptRunFrame, applyRunSnapshot, runClient } from './run-control-state.ts';
import { acceptFrameSequence, rememberRound, requestSnapshot, roundFollows } from './run-frame-filter.ts';
import { controlView, runIdentity } from './run-outbox-test-support.ts';

const roundA = '44444444-4444-4444-8444-444444444444';
const roundB = '55555555-5555-4555-8555-555555555555';
const frame = { runId: runIdentity, controlRev: 3, tick: 13, frame: 10, elapsedMs: 210 };
const snapshot = { runProtocol: 1, runCapabilities: ['step'], runControl: controlView() };
const accept = (s: EditorState, msg: object, request = vi.fn<(s: EditorState) => void>()) =>
  acceptFrameSequence(s, msg, request) && acceptRunFrame(s, msg);

function connected(round = roundA, sequence = 2) {
  const s = { connected: true } as EditorState;
  applyRunSnapshot(s, snapshot);
  rememberRound(s, { round: { roundId: round, sequence } });
  return s;
}

describe('Kinetic stale frame and round filtering (PRG-S02)', () => {
  it('drops frames from another round and keeps frames without a round from older Workers', () => {
    const s = connected();
    expect(accept(s, { ...frame, roundId: roundB })).toBe(false);
    expect(accept(s, { ...frame, roundId: roundA })).toBe(true);
    expect(accept(s, { ...frame, frame: 11 })).toBe(true);
    expect(runClient(s).frame).toBe(11);
  });

  it('asks for a snapshot on a sequence gap and applies nothing until it arrives', () => {
    const s = connected();
    const request = vi.fn<(s: EditorState) => void>();
    expect(accept(s, frame, request)).toBe(true);
    expect(accept(s, { ...frame, frame: 13, tick: 15 }, request)).toBe(false);
    expect(request).toHaveBeenCalledOnce();
    expect(accept(s, { ...frame, frame: 14, tick: 16 }, request)).toBe(false);
    expect(runClient(s).pose?.tick).toBe(13);
    applyRunSnapshot(s, { ...snapshot, runControl: controlView({ tick: 16 }) });
    rememberRound(s, { round: { roundId: roundA, sequence: 2 } });
    expect(accept(s, { ...frame, frame: 40, tick: 17 }, request)).toBe(true);
    expect(request).toHaveBeenCalledOnce();
  });

  it('treats a new run as a new sequence rather than a gap', () => {
    const s = connected();
    expect(accept(s, frame)).toBe(true);
    const request = vi.fn<(s: EditorState) => void>();
    expect(acceptFrameSequence(s, { ...frame, controlRev: 4, frame: 30 }, request)).toBe(true);
    expect(request).not.toHaveBeenCalled();
  });

  it('discards a snapshot from an older round once connected', () => {
    const s = connected(roundB, 3);
    expect(roundFollows(s, { round: { roundId: roundA, sequence: 2 } })).toBe(false);
    expect(roundFollows(s, { round: { roundId: roundB, sequence: 3 } })).toBe(true);
    expect(roundFollows(s, {})).toBe(true);
    s.connected = false;
    expect(roundFollows(s, { round: { roundId: roundA, sequence: 1 } })).toBe(true);
  });

  it('requests the snapshot through a resume message on the open socket', () => {
    const send = vi.fn<(text: string) => void>();
    vi.stubGlobal('WebSocket', { OPEN: 1 });
    const s = { socket: { readyState: 1, send }, revision: { rev: 9 } } as unknown as EditorState;
    requestSnapshot(s);
    expect(JSON.parse(send.mock.calls[0][0])).toEqual({ t: 'resume', v: 1, lastRev: 9, pending: [], snapshot: true });
    vi.unstubAllGlobals();
  });
});
