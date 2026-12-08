import { SharedRoomFailure } from './room-api';
import { attachV3Recovery } from './room-v3-recovery-editor';
import { openV3CoordinatorRoom, type ActiveV3Context, type ActiveV3Room } from './room-v3-coordinator-open';
import type { V3Membership } from './room-v3-membership-types';
import type { SharedRoomState } from './shared-room-types';

export function createV3CoordinatorActive(context: ActiveV3Context) {
  let active: ActiveV3Room | null = null;
  let identity: symbol | undefined;
  function local() {
    context.assertActive();
    if (active || identity) throw new SharedRoomFailure('operation');
  }
  function lifetime() {
    local();
    const token = Symbol();
    identity = token;
    const guard = () => {
      context.assertActive();
      if (identity !== token) throw new SharedRoomFailure('operation');
    };
    const onLeave = async () => {
      if (identity !== token) return;
      identity = undefined;
      active = null;
      await context.left();
    };
    return { guard, onLeave };
  }
  return {
    get: () => active,
    local,
    async open(record: V3Membership) {
      const life = lifetime();
      try {
        active = await openV3CoordinatorRoom(context, record, life);
      } catch (error) {
        await life.onLeave();
        throw error;
      }
    },
    async recover(record: V3Membership) {
      const life = lifetime();
      try {
        const connection = await attachV3Recovery({
          ...context.settings,
          ...context,
          record,
          assertActive: life.guard,
          onLeave: life.onLeave,
        });
        try {
          life.guard();
          active = { record, documentVersion: 3, session: null, leave: connection.leave };
        } catch (error) {
          await connection.leave();
          throw error;
        }
      } catch (error) {
        await life.onLeave();
        throw error;
      }
    },
    state(): Partial<SharedRoomState> {
      if (!active)
        return {
          mode: 'local',
          role: undefined,
          projectName: undefined,
          documentVersion: undefined,
          epoch: undefined,
          canReconnect: false,
          canCheckpoint: false,
          canReplaceGeneration: false,
          canReadGenerations: false,
        };
      const status = active.transport?.status();
      const role = active.session?.role() ?? 'viewer';
      const readable = context.settings.enableGenerations === true && status?.phase === 'ready';
      const writable = !!status && readable && !status.busy && !status.pending && role !== 'viewer';
      return {
        mode: 'shared',
        role,
        projectName: active.record.name,
        documentVersion: 3,
        epoch: active.record.epoch,
        error: status?.error ?? null,
        canReconnect: status?.phase === 'offline',
        canCheckpoint: writable && role === 'owner',
        canReplaceGeneration: writable,
        canReadGenerations: readable,
      };
    },
    dispose: () => active?.leave(),
  };
}
