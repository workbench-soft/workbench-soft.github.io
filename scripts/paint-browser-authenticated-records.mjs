import { openRoomStorage } from '../src/paint/collaboration/room-storage.ts';
import { getSharedRoomControls } from '../src/paint/collaboration/shared-room-port.ts';
import { getEditorStatus } from '../src/paint/collaboration/editor-status.ts';

export function selectAuthorizedRecord(records, controls, status) {
  if (controls?.mode !== 'shared') throw new Error('No live shared test project is selected.');
  const recovery = controls.role === 'viewer' && status?.connection === 'offline' && !controls.canReconnect;
  const rejected = ['access', 'storage', 'commit', 'conflict'].includes(status?.error);
  const candidates = records.filter(
    (record) =>
      (record.active || recovery) &&
      (record.documentVersion ?? 1) === controls.documentVersion &&
      record.epoch === controls.epoch &&
      Boolean(record.rejected) === rejected,
  );
  if (candidates.length !== 1)
    throw new Error(
      `Shared test record selection is ambiguous: epoch ${controls.epoch}, candidates ${candidates.length}.`,
    );
  return candidates[0];
}

export async function withRecord(action) {
  const storage = await openRoomStorage();
  try {
    const record = selectAuthorizedRecord(
      await storage.list(),
      getSharedRoomControls(document).getSnapshot()?.getSnapshot(),
      getEditorStatus(document).getSnapshot(),
    );
    return await action(record, storage);
  } finally {
    storage.close();
  }
}

export async function authorizedRecords() {
  const storage = await openRoomStorage();
  try {
    return (await storage.list()).map(
      ({
        id,
        name,
        active,
        member,
        revision,
        pending,
        rejected,
        confirmed,
        documentVersion,
        epoch,
        latestEpoch,
        pendingGeneration,
      }) => ({
        id,
        name,
        active,
        memberId: member?.id,
        role: member?.role,
        revision,
        pending: pending.length,
        rejected,
        confirmedRevision: confirmed?.revision,
        documentVersion,
        epoch,
        latestEpoch,
        pendingGeneration: pendingGeneration
          ? { id: pendingGeneration.id, reason: pendingGeneration.reason, rejected: pendingGeneration.rejected }
          : undefined,
      }),
    );
  } finally {
    storage.close();
  }
}
