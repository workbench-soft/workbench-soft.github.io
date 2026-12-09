import type { SharedRoomControlsPort } from './shared-room-types';
import type { createRoomControlsState } from './room-controls-state';

export type RoomControlsInvocation = <K extends Exclude<keyof SharedRoomControlsPort, 'subscribe' | 'getSnapshot'>>(
  name: K,
  ...args: Parameters<NonNullable<SharedRoomControlsPort[K]>>
) => Promise<Awaited<ReturnType<NonNullable<SharedRoomControlsPort[K]>>>>;

export function forwardRoomControls(
  state: ReturnType<typeof createRoomControlsState>,
  alive: () => boolean,
  invoke: RoomControlsInvocation,
): SharedRoomControlsPort {
  return {
    getSnapshot: () => (alive() ? state.getSnapshot() : null),
    subscribe: state.subscribe,
    preview: () => invoke('preview'),
    create: (input) => invoke('create', input),
    join: (invitation, identity) => invoke('join', invitation, identity),
    members: () => invoke('members'),
    invites: () => invoke('invites'),
    invite: (role, expiry) => invoke('invite', role, expiry),
    updateMember: (id, role) => invoke('updateMember', id, role),
    revokeMember: (id) => invoke('revokeMember', id),
    revokeInvite: (id) => invoke('revokeInvite', id),
    reconnect: () => invoke('reconnect'),
    recoveries: () => invoke('recoveries'),
    resume: (id) => invoke('resume', id),
    recover: (id) => invoke('recover', id),
    forget: (id) => invoke('forget', id),
    openCurrent: (id) => invoke('openCurrent', id),
    retryGeneration: (id) => invoke('retryGeneration', id),
    recoverGenerationDraft: (id) => invoke('recoverGenerationDraft', id),
    discardGenerationDraft: (id, requestId) =>
      requestId ? invoke('discardGenerationDraft', id, requestId) : invoke('discardGenerationDraft', id),
    checkpoint: () => invoke('checkpoint'),
    generations: () => invoke('generations'),
    recoverGeneration: (epoch, selection) =>
      selection ? invoke('recoverGeneration', epoch, selection) : invoke('recoverGeneration', epoch),
    restoreGeneration: (epoch, selection) =>
      selection ? invoke('restoreGeneration', epoch, selection) : invoke('restoreGeneration', epoch),
    retireGeneration: (epoch, selection) =>
      selection ? invoke('retireGeneration', epoch, selection) : invoke('retireGeneration', epoch),
  };
}
