import { registerSharedRoomControls } from './shared-room-port';
import { captureRoomInvitation } from './room-invitation';
import { createRoomControlsState } from './room-controls-state';
import { sharedRoomErrorCode } from './shared-room-errors';
import { SharedRoomFailure } from './room-api';
import type { SharedRoomControlsPort } from './shared-room-types';
import type { SharedRoomCoordinator } from './room-coordinator';

const key = Symbol.for('workbench-soft.paint.shared-room-installation.v1');
type Installation = { dispose: () => Promise<void> };
export async function uninstallSharedRooms(target: Document) {
  await (Reflect.get(target, key) as Installation | undefined)?.dispose();
}
export function installSharedRooms(
  target: Document,
  options: {
    create?: () => Promise<SharedRoomCoordinator>;
    automatic?: boolean;
  } = {},
): Installation {
  const existing = Reflect.get(target, key) as Installation | undefined;
  if (existing) return existing;
  let disposed = false;
  let pending: Promise<SharedRoomCoordinator> | null = null;
  let stop = () => {};
  const state = createRoomControlsState();
  const load = () =>
    (pending ??= (
      options.create?.() ??
      import('./room-coordinator').then((module) => module.createSharedRoomCoordinator({ target }))
    )
      .then(async (coordinator) => {
        if (disposed) {
          await coordinator.dispose();
          throw new SharedRoomFailure('operation');
        }
        const refresh = () => state.update(coordinator.port.getSnapshot()!);
        stop = coordinator.port.subscribe(refresh);
        refresh();
        return coordinator;
      })
      .catch((error) => {
        pending = null;
        if (!disposed) state.update({ error: sharedRoomErrorCode(error) });
        throw error;
      }));
  const invoke = async <K extends Exclude<keyof SharedRoomControlsPort, 'subscribe' | 'getSnapshot'>>(
    name: K,
    ...args: Parameters<NonNullable<SharedRoomControlsPort[K]>>
  ): Promise<Awaited<ReturnType<NonNullable<SharedRoomControlsPort[K]>>>> => {
    if (disposed) throw new SharedRoomFailure('operation');
    const { port } = await load();
    const action = port[name] as (...values: unknown[]) => Promise<never>;
    if (typeof action !== 'function') throw new SharedRoomFailure('operation');
    return action(...args);
  };
  const port: SharedRoomControlsPort = {
    getSnapshot: () => (disposed ? null : state.getSnapshot()),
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
    discardGenerationDraft: (id) => invoke('discardGenerationDraft', id),
    checkpoint: () => invoke('checkpoint'),
    generations: () => invoke('generations'),
    recoverGeneration: (epoch) => invoke('recoverGeneration', epoch),
    restoreGeneration: (epoch) => invoke('restoreGeneration', epoch),
    retireGeneration: (epoch) => invoke('retireGeneration', epoch),
  };
  const unregister = registerSharedRoomControls(target, port);
  const installation: Installation = {
    async dispose() {
      if (disposed) return;
      disposed = true;
      stop();
      unregister();
      state.clear();
      Reflect.deleteProperty(target, key);
      await pending?.then(
        (coordinator) => coordinator.dispose(),
        () => {},
      );
    },
  };
  Reflect.set(target, key, installation);
  if (options.automatic !== false && target.defaultView) {
    try {
      const invitation = captureRoomInvitation(target.defaultView.location, target.defaultView.history);
      void import('./shared-room-startup')
        .then((module) => module.startSharedRooms(port, invitation, () => !disposed))
        .catch((error) => {
          if (!disposed) state.update({ error: sharedRoomErrorCode(error) });
        });
    } catch (error) {
      state.update({ error: sharedRoomErrorCode(error) });
    }
  }
  return installation;
}
