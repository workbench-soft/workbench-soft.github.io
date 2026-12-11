import { isCommandId } from '../src/shared/machine-edit-envelope.ts';
import { authorizeAction } from '../src/shared/machine-mode-rules.ts';
import { parseSnapshotCommand, SNAPSHOT_COMMAND, type SnapshotResult } from '../src/shared/machine-room-records.ts';
import { socketRole } from './machine-room-gate.ts';
import { roomRecords } from './machine-room-records.ts';
import { restoreSnapshot } from './machine-room-snapshot-restore.ts';
import type { MachineRoomSession } from './machine-room-session.ts';

type SnapshotPeers = {
  actorId(ws: WebSocket): string | undefined;
  send(value: unknown, ws?: WebSocket): void;
  broadcast(value: unknown): void;
};

/**
 * Handles `room-snapshot` before the edit gate. Saving and restoring count as a
 * design reset for the owner's room rules; restoring a snapshot of another
 * mission also needs the mission rule. Viewers never reach here: their socket
 * messages stop at the edit quota. Returns true when the message was handled.
 */
export async function snapshotCommand(
  session: MachineRoomSession,
  peers: SnapshotPeers,
  ws: WebSocket,
  msg: { t?: unknown; commandId?: unknown },
  sendState: (target?: WebSocket) => void,
): Promise<boolean> {
  if (msg.t !== SNAPSHOT_COMMAND) return false;
  const command = parseSnapshotCommand(msg);
  if (!command) {
    const op = (msg as { op?: unknown }).op;
    if (isCommandId(msg.commandId) && (op === 'save' || op === 'restore' || op === 'fetch'))
      peers.send({ t: 'room-snapshot-result', commandId: msg.commandId, op, ok: false, reason: 'invalid' }, ws);
    return true;
  }
  const { snapshots, roster } = roomRecords(session);
  const { commandId } = command;
  const actorId = peers.actorId(ws);
  const ctx = { actorId, role: socketRole(ws), policy: session.policy.current };
  const reply = (result: SnapshotResult) => peers.send(result, ws);
  const denied = (op: SnapshotResult['op']) =>
    reply({ t: 'room-snapshot-result', commandId, op, ok: false, reason: 'forbidden' });
  if (command.op === 'fetch') {
    if (ctx.role === 'viewer') return (denied('fetch'), true);
    const saved = await snapshots.read(session.storage, command.id);
    if (!saved) reply({ t: 'room-snapshot-result', commandId, op: 'fetch', ok: false, reason: 'missing' });
    else
      peers.send({ t: 'room-snapshot-design', commandId, id: saved.id, level: saved.level, design: saved.design }, ws);
    return true;
  }
  if (authorizeAction(ctx, { kind: 'transport', op: 'reset' })) return (denied(command.op), true);
  if (command.op === 'save') {
    const { record } = session;
    await snapshots.save(session.storage, {
      name: command.name,
      at: Date.now(),
      rev: record.rev,
      level: record.level,
      design: record.design,
      ...(actorId ? { by: actorId } : {}),
    });
    reply({ t: 'room-snapshot-result', commandId, op: 'save', ok: true, rev: record.rev });
    sendState();
    return true;
  }
  const mission = !authorizeAction(ctx, { kind: 'transport', op: 'level' });
  const before = session.record.rev;
  reply(await restoreSnapshot(session, snapshots, peers, command, { actorId, roster: roster(), mission }));
  sendState(session.record.rev === before ? ws : undefined);
  return true;
}
