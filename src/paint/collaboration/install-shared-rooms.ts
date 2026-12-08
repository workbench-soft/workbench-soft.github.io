import { registerSharedRoomControls } from './shared-room-port';
import { captureRoomInvitation } from './room-invitation';
import { createRoomControlsState } from './room-controls-state';
import { sharedRoomErrorCode } from './shared-room-errors';
import { SharedRoomFailure } from './room-api';
import { forwardRoomControls } from './room-controls-forwarding';
import type { RoomControlsInvocation } from './room-controls-forwarding';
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
      import('./room-coordinator').then((module) =>
        module.createSharedRoomCoordinator({
          target,
          ...(import.meta.env.PUBLIC_PAINT_ENABLE_V3 === 'true'
            ? {
                v3: {
                  createRooms: true,
                  ...(import.meta.env.PUBLIC_PAINT_ENABLE_V3_GENERATIONS === 'true'
                    ? { enableGenerations: true as const }
                    : {}),
                },
              }
            : {}),
        }),
      )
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
  const invoke: RoomControlsInvocation = async (name, ...args) => {
    if (disposed) throw new SharedRoomFailure('operation');
    const { port } = await load();
    const action = port[name] as (...values: unknown[]) => Promise<never>;
    if (typeof action !== 'function') throw new SharedRoomFailure('operation');
    return action(...args);
  };
  const port = forwardRoomControls(state, () => !disposed, invoke);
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
