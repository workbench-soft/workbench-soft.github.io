import type { EditorState } from './state.ts';
import { runClient } from './run-control-state.ts';
import { RESUME, RESUME_PROTOCOL } from '../shared/machine-resume.ts';

type Sequence = { roundId?: string; sequence?: number; gap?: boolean };
type RoundSnapshot = { round?: { roundId?: unknown; sequence?: unknown } };
type FrameMessage = { roundId?: unknown; runId?: string; controlRev?: number; frame?: number };
const sequences = new WeakMap<EditorState, Sequence>();

function readRound(msg: RoundSnapshot) {
  const round = msg.round;
  if (!round || typeof round.roundId !== 'string' || !Number.isSafeInteger(round.sequence)) return;
  return { roundId: round.roundId, sequence: round.sequence as number };
}

/** A snapshot from an older round than the one this connection already showed is stale. */
export function roundFollows(s: EditorState, msg: RoundSnapshot) {
  const round = readRound(msg),
    known = sequences.get(s)?.sequence;
  return !round || !s.connected || known === undefined || round.sequence >= known;
}

/** Records the applied snapshot's round. A full snapshot also ends any wait after a frame gap. */
export function rememberRound(s: EditorState, msg: RoundSnapshot) {
  const round = readRound(msg);
  sequences.set(s, round ?? {});
}

/** Asks the room for a fresh snapshot on the current socket. Older Workers ignore it. */
export function requestSnapshot(s: EditorState) {
  const socket = s.socket;
  if (!socket || socket.readyState !== WebSocket.OPEN) return;
  const lastRev = s.revision?.rev ?? 0;
  socket.send(JSON.stringify({ t: RESUME, v: RESUME_PROTOCOL, lastRev, pending: [], snapshot: true }));
}

/**
 * Drops frames from another round, and frames after a sequence gap until a fresh
 * snapshot arrives: frames carry pose deltas, so applying one after a gap would
 * leave missed bodies stale. If no snapshot comes, run stream liveness reconnects.
 */
export function acceptFrameSequence(s: EditorState, msg: FrameMessage, request = requestSnapshot) {
  const known = sequences.get(s) ?? {};
  if (typeof msg.roundId === 'string' && known.roundId !== undefined && msg.roundId !== known.roundId) return false;
  if (known.gap) return false;
  const run = runClient(s),
    view = run.view;
  const sameRun = !!view && msg.runId === view.runId && msg.controlRev === view.controlRev;
  const frame = msg.frame;
  if (!s.connected || !sameRun || run.frame === undefined || !Number.isSafeInteger(frame)) return true;
  if (frame! <= run.frame + 1) return true;
  sequences.set(s, { ...known, gap: true });
  request(s);
  return false;
}
