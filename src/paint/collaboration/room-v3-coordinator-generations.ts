import { getPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { SharedRoomFailure } from './room-api';
import type { SharedEditorPort } from './editor-port';
import type { createV3CoordinatorActive } from './room-v3-coordinator-active';
import type { ActiveV3Room } from './room-v3-coordinator-open';
import type { V3MembershipContext } from './room-v3-membership-context';
import type { V3RestoreInput } from './room-v3-session-types';
import { createV3ReplacementControls } from './room-v3-replacement-controls';

export function createV3GenerationControls(
  context: Pick<V3MembershipContext, 'api' | 'assertActive'> & {
    target: Document;
    active: ReturnType<typeof createV3CoordinatorActive>;
    enabled?: true;
    mutate: <T>(action: () => Promise<T>) => Promise<T>;
    resume: (id: string) => Promise<void>;
  },
) {
  const { active, api, mutate } = context;
  function current(write = false, owner = false, switching = false) {
    context.assertActive();
    const room = active.get();
    const session = room?.transport;
    if (!context.enabled || !room || !session || !room.session) throw new SharedRoomFailure('operation');
    const status = session.status();
    if (status.phase !== 'ready' || status.busy || ((write || switching) && status.pending))
      throw new SharedRoomFailure('conflict');
    const role = room.session.role();
    if ((write && role === 'viewer') || (owner && role !== 'owner')) throw new SharedRoomFailure('access');
    if (write || switching) {
      const editor = getPaintPort(context.target, 'collaboration-editor') as SharedEditorPort | undefined;
      if (!editor || editor.busy()) throw new SharedRoomFailure('changed');
    }
    return { room, session };
  }
  function selection(epoch: number, input?: V3RestoreInput) {
    if (!input || input.epoch !== epoch) throw new SharedRoomFailure('changed');
    return structuredClone(input);
  }
  async function handoff(room: ActiveV3Room) {
    context.assertActive();
    if (active.get() !== room) throw new SharedRoomFailure('changed');
    // Only an acknowledged generation may replace the live attachment.
    // The durable receipt remains recoverable if opening the next epoch fails.
    await room.leave();
    await context.resume(room.record.id);
  }
  async function replace(input?: V3RestoreInput) {
    const { room, session } = current(true, !input);
    if (input) await session.restoreGeneration(input);
    else await session.checkpoint();
    await handoff(room);
  }
  return {
    replacement: createV3ReplacementControls({ current: () => current(true), handoff, mutate }),
    generations: () => mutate(() => current().session.listGenerations()),
    checkpoint: () => mutate(() => replace()),
    recoverGeneration: (epoch: number, input?: V3RestoreInput) =>
      mutate(async () => {
        const selected = selection(epoch, input);
        const { room, session } = current(false, false, true);
        const retained = await session.readGeneration(selected);
        if (current(false, false, true).room !== room || session.status().revision !== selected.currentRevision)
          throw new SharedRoomFailure('changed');
        await room.leave();
        await active.viewRetained(room.record, retained);
      }),
    restoreGeneration: (epoch: number, input?: V3RestoreInput) => mutate(() => replace(selection(epoch, input))),
    retireGeneration: (epoch: number, input?: V3RestoreInput) =>
      mutate(async () => {
        const selected = selection(epoch, input);
        const { room, session } = current(true, true);
        const versions = await session.listGenerations();
        if (
          versions.epoch !== selected.currentEpoch ||
          versions.revision !== selected.currentRevision ||
          !versions.retained.some((item) => item.epoch === selected.epoch && item.revision === selected.revision)
        )
          throw new SharedRoomFailure('changed');
        if (current(true, true).room !== room || session.status().revision !== versions.revision)
          throw new SharedRoomFailure('changed');
        await api.room(room.record, '/generations/' + epoch, 'DELETE', { expectedRevision: versions.revision });
      }),
  };
}
