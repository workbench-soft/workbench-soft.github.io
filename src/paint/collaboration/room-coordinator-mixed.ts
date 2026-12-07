import { SharedRoomFailure } from './room-api';
import { createRoomControlsState } from './room-controls-state';
import { forwardRoomControls, type RoomControlsInvocation } from './room-controls-forwarding';
import { localRoomState } from './room-active-state';
import { parseRoomInvitation } from './room-invitation';
import type { SharedRoomCoordinator } from './room-coordinator';
import type { createV3RoomCoordinator } from './room-v3-coordinator';

const local = new Set([
  'preview',
  'create',
  'join',
  'resume',
  'recover',
  'forget',
  'openCurrent',
  'retryGeneration',
  'recoverGenerationDraft',
  'discardGenerationDraft',
]);
const saved = new Set([
  'resume',
  'recover',
  'forget',
  'openCurrent',
  'retryGeneration',
  'recoverGenerationDraft',
  'discardGenerationDraft',
]);

export function createMixedRoomCoordinator(
  legacy: SharedRoomCoordinator,
  v3: Awaited<ReturnType<typeof createV3RoomCoordinator>>,
  createV3: boolean,
): SharedRoomCoordinator {
  const state = createRoomControlsState();
  let selected = legacy.port,
    routing = false,
    disposed = false;
  const current = () =>
    v3.port.getSnapshot()?.mode !== 'local'
      ? v3.port
      : legacy.port.getSnapshot()?.mode !== 'local'
        ? legacy.port
        : selected;
  function sync() {
    if (disposed) return;
    const snapshot = current().getSnapshot();
    state.update({ ...localRoomState(), error: null, ...snapshot, busy: routing || !!snapshot?.busy });
  }
  const stops = [legacy.port.subscribe(sync), v3.port.subscribe(sync)];
  sync();
  const invoke = (async (name: Parameters<RoomControlsInvocation>[0], ...args: unknown[]) => {
    if (disposed || routing) throw new SharedRoomFailure('operation');
    if (name === 'recoveries') {
      const [old, next] = await Promise.all([legacy.port.recoveries!(), v3.port.recoveries!()]);
      return [...next, ...old];
    }
    if (
      local.has(name) &&
      [legacy.port, v3.port].some((port) => {
        const snapshot = port.getSnapshot();
        return snapshot?.busy || snapshot?.mode !== 'local';
      })
    )
      throw new SharedRoomFailure('operation');
    routing = true;
    sync();
    try {
      if (name === 'create' || name === 'preview') selected = createV3 ? v3.port : legacy.port;
      else if (name === 'join')
        selected = parseRoomInvitation(String(args[0])).documentVersion === 3 ? v3.port : legacy.port;
      else if (saved.has(name)) selected = (await v3.has(String(args[0]))) ? v3.port : legacy.port;
      else selected = current();
      if (disposed) throw new SharedRoomFailure('operation');
      const action = selected[name] as ((...values: unknown[]) => Promise<unknown>) | undefined;
      if (!action) throw new SharedRoomFailure('operation');
      return await action(...args);
    } finally {
      routing = false;
      sync();
    }
  }) as RoomControlsInvocation;
  return {
    port: forwardRoomControls(state, () => !disposed, invoke),
    async dispose() {
      if (disposed) return;
      disposed = true;
      for (const stop of stops) stop();
      state.clear();
      const results = await Promise.allSettled([legacy.dispose(), v3.dispose()]);
      const failure = results.find((result) => result.status === 'rejected');
      if (failure?.status === 'rejected') throw failure.reason;
    },
  };
}
