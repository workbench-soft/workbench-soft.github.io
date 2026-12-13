import { SNAPSHOT_COMMAND, type ActorLabel, type SnapshotReason } from '../shared/machine-room-records.ts';
import type { Blueprint } from '../shared/machine.ts';
import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import type { EditorState } from './state.ts';
import { roomSnapshotsCopy } from './room-snapshots-copy.ts';
import { roomActivityCopy } from './room-activity-copy.ts';
import { actorName } from './room-records-format.ts';
import { forkPrivateRoom } from './private-room-api.ts';
import { roomLink } from './room-address.ts';
import { updateFeedback } from './feedback-ui.ts';
import { fill } from './i18n/define.ts';

type Op = 'save' | 'restore' | 'fetch';
type Body =
  | { op: 'save'; name: string }
  | { op: 'restore'; id: string; expectedRev: number }
  | { op: 'fetch'; id: string };
type Progress = { busy: boolean; status: string; pending: Map<string, Op> };
const progress = new WeakMap<EditorState, Progress>();
const TIMEOUT_MS = 15_000;

export function snapshotProgress(s: EditorState): Progress {
  let value = progress.get(s);
  if (!value) progress.set(s, (value = { busy: false, status: '', pending: new Map() }));
  return value;
}

function show(s: EditorState, busy: boolean, status: string) {
  Object.assign(snapshotProgress(s), { busy, status });
  s.invalidate();
}

/** Sends a snapshot command straight to the room: it is not a design edit, so it skips the outbox. */
export function sendSnapshot(s: EditorState, body: Body) {
  const copy = roomSnapshotsCopy();
  if (!s.connected || s.socket?.readyState !== WebSocket.OPEN) {
    show(s, false, copy.offline);
    return false;
  }
  const commandId = crypto.randomUUID();
  const { pending } = snapshotProgress(s);
  pending.set(commandId, body.op);
  s.socket.send(JSON.stringify({ t: SNAPSHOT_COMMAND, v: 1, commandId, ...body }));
  show(s, true, body.op === 'save' ? copy.saving : body.op === 'restore' ? copy.restoring : copy.forking);
  setTimeout(() => {
    if (pending.delete(commandId)) show(s, false, copy.offline);
  }, TIMEOUT_MS);
  return true;
}

async function fork(s: EditorState, level: number, design: Blueprint) {
  try {
    const backup: BlueprintBackup = {
      schemaVersion: 1,
      catalogVersion: 1,
      name: 'fork',
      savedAt: Date.now(),
      level,
      design,
    };
    location.assign(roomLink(new URL(location.href), await forkPrivateRoom(backup)));
  } catch {
    show(s, false, roomSnapshotsCopy().forkFailed);
  }
}

type Message = { [key: string]: unknown };

/** Settles snapshot results, opens a fetched snapshot as a fork and shows restore notices. */
export function receiveSnapshotMessage(s: EditorState, msg: Message): boolean {
  const copy = roomSnapshotsCopy();
  const { pending } = snapshotProgress(s);
  const op = typeof msg.commandId === 'string' ? pending.get(msg.commandId) : undefined;
  if (msg.t === 'room-snapshot-result') {
    if (!op) return true;
    pending.delete(msg.commandId as string);
    const known = typeof msg.reason === 'string' && Object.hasOwn(copy.reasons, msg.reason);
    const reason = known ? copy.reasons[msg.reason as SnapshotReason] : copy.reasons.invalid;
    show(s, false, msg.ok === true ? (op === 'save' ? copy.saved : '') : reason);
    return true;
  }
  if (msg.t === 'room-snapshot-design') {
    if (op !== 'fetch') return true;
    pending.delete(msg.commandId as string);
    void fork(s, msg.level as number, msg.design as Blueprint);
    return true;
  }
  if (msg.t !== 'room-snapshot-notice' || typeof msg.name !== 'string') return false;
  const by = msg.by && typeof msg.by === 'object' ? (msg.by as ActorLabel) : { who: 0 };
  const text = msg.phase === 'restoring' ? copy.noticeRestoring : copy.noticeRestored;
  updateFeedback('notice', fill(text, { who: actorName(roomActivityCopy(), by), name: msg.name }));
  return true;
}
