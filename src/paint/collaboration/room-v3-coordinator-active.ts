import { SharedRoomFailure } from './room-api';
import { membershipStorage } from './room-v3-membership-context';
import { attachV3Recovery } from './room-v3-recovery-editor';
import { attachV3RetainedEditor, type RetainedV3Artwork } from './room-v3-retained-editor';
import { activeV3State } from './room-v3-active-state';
import {
  openV3CoordinatorRoom,
  type ActiveV3Context,
  type ActiveV3Room,
  type ActiveV3Lifetime,
} from './room-v3-coordinator-open';
import type { V3Membership } from './room-v3-membership-types';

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
      const record = active?.record;
      identity = undefined;
      active = null;
      try {
        if (record)
          await membershipStorage(() => context.storage.save({ ...record, active: false, updatedAt: Date.now() }));
      } finally {
        await context.left();
      }
    };
    return { guard, onLeave };
  }
  async function attach(open: (life: ActiveV3Lifetime) => Promise<ActiveV3Room>, preserveActivity = false) {
    const life = lifetime();
    try {
      const room = await open(life);
      try {
        life.guard();
        active = room;
        const record = preserveActivity ? room.record : { ...room.record, active: true, updatedAt: Date.now() };
        await membershipStorage(() => context.storage.save(record));
        life.guard();
        active = { ...room, record };
      } catch (error) {
        await room.leave();
        throw error;
      }
    } catch (error) {
      await life.onLeave();
      throw error;
    }
  }
  return {
    get: () => active,
    local,
    open: (record: V3Membership) => attach((life) => openV3CoordinatorRoom(context, record, life)),
    recover: (record: V3Membership) =>
      attach(async (life) => {
        const connection = await attachV3Recovery({
          ...context.settings,
          ...context,
          record,
          assertActive: life.guard,
          onLeave: life.onLeave,
        });
        return { record, documentVersion: 3, session: null, leave: connection.leave };
      }),
    viewRetained: (record: V3Membership, artwork: RetainedV3Artwork) =>
      attach(
        async (life) => {
          const connection = await attachV3RetainedEditor(context, artwork, life);
          return {
            record,
            documentVersion: 3,
            session: null,
            retainedEpoch: artwork.state.epoch,
            leave: connection.leave,
          };
        },
        !artwork.replacementDraft && record.active === true,
      ),
    state: () => activeV3State(active, context.settings.enableGenerations),
    dispose: () => active?.leave(),
  };
}
