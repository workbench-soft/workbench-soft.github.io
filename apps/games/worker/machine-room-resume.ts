import { RECEIPT_LIMIT, type EditReceipt } from './machine-edit-receipts.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import type { MachinePeers } from './machine-peers.ts';
import { socketRole } from './machine-room-gate.ts';
import {
  parseResumeRequest,
  RECEIPTS,
  RESUME_PROTOCOL,
  type ResumeReceipt,
  type ResumeReceipts,
  type ResumeRequest,
} from '../src/shared/machine-resume.ts';

/**
 * The oldest expected revision whose command would still have a member receipt.
 * The member journal keeps the last RECEIPT_LIMIT entries in commit order, so it
 * only forgets anything once it is full; then everything before its oldest entry is gone.
 */
export function receiptHorizon(receipts: readonly EditReceipt[]): number {
  const scoped = receipts.filter((entry) => entry.actorId !== undefined);
  if (scoped.length < RECEIPT_LIMIT) return 0;
  return Math.min(...scoped.map((entry) => entry.rev)) - 1;
}

/** Answers from memory only: the edit journal and the run and transport receipts already loaded. */
export function resumeReceipts(session: MachineRoomSession, request: ResumeRequest, actor: string): ResumeReceipts {
  const edits = session.receipts;
  const receipts = request.pending.map((commandId): ResumeReceipt => {
    const edit = edits.find((entry) => entry.actorId === actor && entry.commandId === commandId);
    const rev = edit?.rev ?? session.controls.match(actor, commandId)?.rev;
    return rev === undefined ? { commandId, status: 'unknown' } : { commandId, rev, status: 'committed' };
  });
  const rev = session.record.rev;
  return { t: RECEIPTS, v: RESUME_PROTOCOL, rev, receipts, horizonRev: Math.min(receiptHorizon(edits), rev) };
}

/**
 * Handles `resume` before the policy gate: it reads, never writes, and never mutates the room.
 * Viewers and anonymous sockets own no receipts, so they only get the snapshot they ask for.
 */
export function resumeRoom(
  session: MachineRoomSession,
  peers: MachinePeers,
  ws: WebSocket,
  msg: unknown,
  sendState: (target?: WebSocket) => void,
) {
  const request = parseResumeRequest(msg);
  if (!request) return;
  const actor = peers.actorId(ws);
  if (actor && socketRole(ws) !== 'viewer') peers.send(resumeReceipts(session, request, actor), ws);
  if (request.snapshot) sendState(ws);
}
