import { RESTORE_OP, type SnapshotCommand, type SnapshotResult } from '../src/shared/machine-room-records.ts';
import type { Command } from '../src/shared/machine-commands.ts';
import type { RoomSnapshots } from './machine-room-snapshot-store.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import { actorLabel, type Roster } from './machine-room-activity.ts';
import { uncommittedVictory } from './machine-run-control-view.ts';
import { generatedAdmissionIssue } from './machine-generated-admission.ts';

type Restore = Extract<SnapshotCommand, { op: 'restore' }>;
type NoticePeers = { broadcast(value: unknown): void };
export type RestoreAccess = { actorId?: string; roster: Roster; mission: boolean };

async function fingerprint(command: Restore) {
  const bytes = new TextEncoder().encode(JSON.stringify([RESTORE_OP, command.id, command.expectedRev]));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, '0')).join('');
}

/**
 * Returns the room to a snapshot as a new revision. The design it replaces is
 * saved first as an automatic snapshot, so nobody's later work is lost, and
 * every participant is told before and after. Undo entries the restore
 * overlaps become blocked through the ordinary commit path.
 */
export async function restoreSnapshot(
  session: MachineRoomSession,
  snapshots: RoomSnapshots,
  peers: NoticePeers,
  command: Restore,
  access: RestoreAccess,
  admit = generatedAdmissionIssue,
): Promise<SnapshotResult> {
  const { commandId } = command;
  const result = { t: 'room-snapshot-result', commandId, op: 'restore' } as const;
  const fail = (reason: Extract<SnapshotResult, { ok: false }>['reason']) => ({
    ...result,
    ok: false as const,
    reason,
  });
  const print = await fingerprint(command);
  const prior = session.receipts.find((r) => r.actorId === access.actorId && r.commandId === commandId);
  if (prior) return prior.fingerprint === print ? { ...result, ok: true, rev: prior.rev } : fail('invalid');
  if (session.sim.running) return fail('running');
  const record = session.record;
  if (command.expectedRev !== record.rev || uncommittedVictory(session)) return fail('conflict');
  const saved = await snapshots.read(session.storage, command.id);
  if (!saved) return fail('missing');
  const mission = saved.level !== record.level;
  if (mission && !access.mission) return fail('forbidden');
  if (mission && (await admit(saved.level))) return fail('invalid');
  const by = actorLabel(access.roster, access.actorId);
  peers.broadcast({ t: 'room-snapshot-notice', phase: 'restoring', name: saved.name, by });
  const actor = access.actorId ? { by: access.actorId } : {};
  const at = Date.now();
  await snapshots.save(session.storage, {
    name: saved.name,
    auto: true,
    at,
    rev: record.rev,
    level: record.level,
    design: record.design,
    ...actor,
  });
  const next = { ...record, design: saved.design, level: saved.level, rev: record.rev + 1, won: false };
  const receipt = {
    commandId,
    fingerprint: print,
    rev: next.rev,
    ...(access.actorId ? { actorId: access.actorId } : {}),
    op: RESTORE_OP,
    at,
  };
  const level: Command | undefined = mission ? { t: 'level', level: saved.level } : undefined;
  await session.resetTo(next, receipt, level, access.actorId);
  peers.broadcast({ t: 'room-snapshot-notice', phase: 'restored', name: saved.name, by, rev: next.rev });
  return { ...result, ok: true, rev: next.rev };
}
