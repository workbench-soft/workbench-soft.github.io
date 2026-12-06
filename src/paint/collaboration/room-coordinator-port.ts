import type { createRoomControlsState } from './room-controls-state';
import type { createRoomActions } from './room-actions';
import type { createOwnerActions } from './room-owner-actions';
import type { createRoomGenerationControls } from './room-generation-controls';
import type { SharedRoomControlsPort } from './shared-room-types';

export function createCoordinatorPort(options: {
  state: ReturnType<typeof createRoomControlsState>;
  actions: ReturnType<typeof createRoomActions>;
  owner: ReturnType<typeof createOwnerActions>;
  generations: ReturnType<typeof createRoomGenerationControls>;
  reconnect: () => Promise<void>;
  mutate: <T>(action: () => Promise<T>, mode?: 'creating' | 'joining') => Promise<T>;
}): SharedRoomControlsPort {
  const { state, actions, owner, generations, mutate } = options;
  return {
    getSnapshot: state.getSnapshot,
    subscribe: state.subscribe,
    preview: actions.preview,
    create: (input) => mutate(() => actions.create(input), 'creating'),
    join: (invitation, identity) => mutate(() => actions.join(invitation, identity), 'joining'),
    members: owner.members,
    invites: owner.invites,
    invite: (role, expiry) => mutate(() => owner.invite(role, expiry)),
    updateMember: (id, role) => mutate(() => owner.updateMember(id, role)),
    revokeMember: (id) => mutate(() => owner.revokeMember(id)),
    revokeInvite: (id) => mutate(() => owner.revokeInvite(id)),
    recoveries: actions.recoveries,
    resume: (id) => mutate(() => actions.resume(id), 'joining'),
    recover: (id) => mutate(() => actions.recover(id), 'joining'),
    openCurrent: (id) => mutate(() => actions.openCurrent(id), 'joining'),
    retryGeneration: (id) => mutate(() => actions.retryGeneration(id), 'joining'),
    recoverGenerationDraft: (id) => mutate(() => actions.recoverGenerationDraft(id), 'joining'),
    discardGenerationDraft: (id) => mutate(() => actions.discardGenerationDraft(id)),
    forget: (id) => mutate(() => actions.forget(id)),
    reconnect: () => mutate(options.reconnect),
    generations: generations.generations,
    checkpoint: () => mutate(generations.checkpoint),
    recoverGeneration: (epoch) => mutate(() => generations.recoverGeneration(epoch)),
    restoreGeneration: (epoch) => mutate(() => generations.restoreGeneration(epoch)),
    retireGeneration: (epoch) => mutate(() => generations.retireGeneration(epoch)),
  };
}
