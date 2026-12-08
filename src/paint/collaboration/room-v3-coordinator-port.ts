import { SharedRoomFailure } from './room-api';
import { createOwnerActions } from './room-owner-actions';
import { roomEngine } from './room-engine';
import { createV3GenerationControls } from './room-v3-coordinator-generations';
import { createV3Membership, joinV3Membership } from './room-v3-membership';
import { resumeV3Membership } from './room-v3-membership-resume';
import { forgetV3Membership, listV3Recoveries } from './room-v3-recovery-list';
import { requireV3Membership } from './room-v3-membership-info';
import { membershipStorage, type V3MembershipContext } from './room-v3-membership-context';
import type { createV3CoordinatorActive } from './room-v3-coordinator-active';
import type { createRoomControlsState } from './room-controls-state';
import type { SharedRoomControlsPort } from './shared-room-types';
import type { V3CoordinatorSettings } from './room-v3-coordinator-types';

export function createV3CoordinatorPort(
  context: V3MembershipContext & {
    target: Document;
    signal: AbortSignal;
    settings: V3CoordinatorSettings;
    state: ReturnType<typeof createRoomControlsState>;
    active: ReturnType<typeof createV3CoordinatorActive>;
    mutate: <T>(action: () => Promise<T>, mode?: 'creating' | 'joining') => Promise<T>;
  },
): SharedRoomControlsPort {
  const { active, mutate, state, settings } = context;
  const owner = createOwnerActions(context.api, active.get);
  async function engine(prepare = false) {
    active.local();
    const ports = await roomEngine(context.target, context.signal);
    if (!ports.editor.attachV3) throw new SharedRoomFailure('operation');
    if (prepare) await ports.editor.prepare?.();
    active.local();
    return ports;
  }
  const prepare = () => engine(true);
  async function resume(id: string) {
    await prepare();
    try {
      await active.open(await resumeV3Membership(context, id));
    } catch (error) {
      if (!(error instanceof SharedRoomFailure && error.code === 'generation')) throw error;
      await prepare();
      await active.open(await resumeV3Membership(context, id));
    }
  }
  return {
    ...createV3GenerationControls({ ...context, enabled: settings.enableGenerations, resume }),
    getSnapshot: state.getSnapshot,
    subscribe: state.subscribe,
    preview: async () => (await engine()).source.preview(3),
    create: (input) =>
      mutate(async () => {
        if (!settings.createRooms || input.consent !== true) throw new SharedRoomFailure('operation');
        const { source } = await prepare();
        await active.open(await createV3Membership(context, { ...input, source: source.capture(input.previewId, 3) }));
      }, 'creating'),
    join: (invitation, identity) =>
      mutate(async () => {
        await prepare();
        await active.open(await joinV3Membership(context, { invitation, identity, consent: true }));
      }, 'joining'),
    resume: (id) => mutate(() => resume(id), 'joining'),
    recover: (id) =>
      mutate(async () => {
        await prepare();
        await context.claim(id);
        const raw = await membershipStorage(() => context.storage.get(id));
        if (!raw) throw new SharedRoomFailure('access');
        await active.recover(requireV3Membership(raw, context.api.origin));
      }, 'joining'),
    forget: (id) =>
      mutate(async () => {
        active.local();
        await forgetV3Membership(context, id, settings);
      }),
    recoveries: () => listV3Recoveries(context, settings),
    members: owner.members,
    invites: owner.invites,
    invite: (role, expiry) => mutate(() => owner.invite(role, expiry)),
    updateMember: (id, role) => mutate(() => owner.updateMember(id, role)),
    revokeMember: (id) => mutate(() => owner.revokeMember(id)),
    revokeInvite: (id) => mutate(() => owner.revokeInvite(id)),
    reconnect: () =>
      mutate(async () => {
        const room = active.get();
        if (!room?.transport) throw new SharedRoomFailure('access');
        try {
          if (room.transport.status().error !== 'generation') {
            await room.transport.connect();
            return;
          }
        } catch (error) {
          if (!(error instanceof SharedRoomFailure && error.code === 'generation')) throw error;
        }
        await room.leave();
        await resume(room.record.id);
      }),
  };
}
