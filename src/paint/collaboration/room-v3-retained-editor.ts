import { SharedRoomFailure } from './room-api';
import { roomEngine } from './room-engine';
import { publishEditorStatus } from './editor-status';
import type { CorrectionProjection } from './document-v3-projection';
import type { SharedEditorCommands } from './editor-port';
import type { RoomV3State } from './room-v3-state';
import type { ActiveV3Context, ActiveV3Lifetime } from './room-v3-coordinator-open';

export type RetainedV3Artwork = {
  state: Pick<RoomV3State, 'name' | 'epoch'>;
  projection: CorrectionProjection;
  replacementDraft?: true;
};

const commands: SharedEditorCommands = {
  access: (tool) =>
    ['hand', 'eyedropper'].includes(tool)
      ? { allowed: true, reason: null }
      : { allowed: false, reason: 'This shared recovery copy is read only.' },
  canUndo: () => false,
  canRedo: () => false,
  undo: () => {},
  redo: () => {},
  flush: () => {},
};

export async function attachV3RetainedEditor(
  context: Pick<ActiveV3Context, 'target' | 'signal'>,
  artwork: RetainedV3Artwork,
  life: ActiveV3Lifetime,
) {
  const { state, projection } = artwork;
  let closing: Promise<void> | undefined;
  const guard = () => {
    if (closing) throw new SharedRoomFailure('operation');
    context.signal.throwIfAborted();
    life.guard();
  };
  const { editor } = await roomEngine(context.target, context.signal);
  await editor.prepare?.();
  guard();
  if (!editor.attachV3) throw new SharedRoomFailure('operation');
  const lease = await editor.attachV3(projection, commands, guard);
  let status: ReturnType<typeof publishEditorStatus> | undefined;
  function leave() {
    return (closing ??= Promise.resolve().then(async () => {
      try {
        lease.detach();
      } finally {
        status?.dispose();
        await life.onLeave();
      }
    }));
  }
  try {
    guard();
    status = publishEditorStatus(
      context.target,
      {
        projectName: state.name,
        ...(artwork.replacementDraft
          ? { replacementDraft: true as const, localReady: true }
          : { historicalEpoch: state.epoch }),
        role: 'viewer',
        error: null,
      },
      {
        leave,
        exportProject() {
          guard();
          if (editor.busy()) throw new SharedRoomFailure('changed');
          return editor.exportProject();
        },
      },
    );
    return { leave };
  } catch (error) {
    await leave();
    throw error;
  }
}
