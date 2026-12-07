import { SharedRoomFailure } from './room-api';
import { roomEngine } from './room-engine';
import { publishEditorStatus } from './editor-status';
import { recoverV3Projection, v3MembershipIdentity, type V3RecoveryOptions } from './room-v3-recovery';
import { openRoomV3Journal } from './room-v3-journal';
import type { V3Membership, V3MembershipStorage } from './room-v3-membership-types';
import type { SharedEditorCommands } from './editor-port';

const commands: SharedEditorCommands = {
  access: (tool) =>
    ['hand', 'eyedropper'].includes(tool)
      ? { allowed: true, reason: null }
      : { allowed: false, reason: 'Cached shared artwork is read only.' },
  canUndo: () => false,
  canRedo: () => false,
  undo: () => {},
  redo: () => {},
  flush: () => {},
};

export async function attachV3Recovery(
  options: V3RecoveryOptions & {
    target: Document;
    record: V3Membership;
    storage: V3MembershipStorage;
    signal: AbortSignal;
    assertActive: () => void;
    onLeave: () => void | Promise<void>;
  },
) {
  let closing: Promise<void> | undefined;
  const guard = () => {
    if (closing) throw new SharedRoomFailure('operation');
    options.signal.throwIfAborted();
    options.assertActive();
  };
  const { editor } = await roomEngine(options.target, options.signal);
  await editor.prepare?.();
  guard();
  if (!editor.attachV3) throw new SharedRoomFailure('operation');
  const recovered = await recoverV3Projection(options.record, options.storage, options, options.signal);
  guard();
  const lease = await editor.attachV3(recovered.projection, commands, guard);
  let status: ReturnType<typeof publishEditorStatus> | undefined;
  function leave() {
    return (closing ??= Promise.resolve().then(async () => {
      try {
        lease.detach();
      } finally {
        status?.dispose();
        await options.onLeave();
      }
    }));
  }
  try {
    guard();
    status = publishEditorStatus(
      options.target,
      {
        projectName: options.record.name,
        role: 'viewer',
        connection: 'offline',
        providerSynced: false,
        localReady: true,
        pendingOperations: Number(recovered.pending),
        durable: false,
        error: recovered.rejectedId ? 'rejected-copy' : 'connection',
      },
      {
        leave,
        exportProject: editor.exportProject,
        async discardRejected() {
          guard();
          if (!recovered.rejectedId || editor.busy()) throw new SharedRoomFailure('operation');
          const journal = await openRoomV3Journal(v3MembershipIdentity(options.record), options.journalName);
          try {
            guard();
            await journal.discardRejected(recovered.rejectedId);
          } finally {
            journal.close();
          }
          await leave();
        },
      },
    );
    return { leave };
  } catch (error) {
    await leave();
    throw error;
  }
}
