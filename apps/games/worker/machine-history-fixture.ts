import type { Command } from '../src/shared/machine-commands.ts';
import type { EditEnvelope } from '../src/shared/machine-edit-envelope.ts';
import type { Blueprint } from '../src/shared/machine.ts';
import { MachineRoomSession } from './machine-room-session.ts';
import { translationRoom } from './machine-translate-fixture.ts';
import type { RoomStorage } from './machine-room-storage.ts';

export const HISTORY_ACTOR = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
export const HISTORY_PEER = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
export const historyId = (n: number) => '00000000-0000-4000-8000-' + n.toString(16).padStart(12, '0');
export const historyHooks = { hasPeers: () => false, broadcast: () => {}, changed: () => {}, victory: () => {} };

export async function historyRoom(design?: Blueprint) {
  return design ? translationRoom(design.parts.length, design.parts, design.links) : translationRoom();
}

export function historyEnvelope(
  session: MachineRoomSession,
  edit: Command,
  id: string = crypto.randomUUID(),
): EditEnvelope {
  return { t: 'edit-command', v: 1, commandId: id, expectedRev: session.record.rev, edit };
}

export function historyDo(session: MachineRoomSession, edit: Command, actor = HISTORY_ACTOR, id?: string) {
  return session.versionedEdit(historyEnvelope(session, edit, id), actor);
}

export const historyView = (session: MachineRoomSession, actor = HISTORY_ACTOR) =>
  session.history.view(session.record, actor)!;
export const historyUndo = (session: MachineRoomSession, actor = HISTORY_ACTOR) =>
  historyDo(session, { t: 'history-undo', id: historyView(session, actor).undo!.id }, actor);
export const historyRedo = (session: MachineRoomSession, actor = HISTORY_ACTOR) =>
  historyDo(session, { t: 'history-redo', id: historyView(session, actor).redo!.id }, actor);

export async function historyRestart(storage: RoomStorage) {
  const recovered = new MachineRoomSession(storage);
  await recovered.load();
  return recovered;
}
