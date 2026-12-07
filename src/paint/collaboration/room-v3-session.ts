import { SharedRoomFailure } from './room-api';
import { openV3SessionResources } from './room-v3-session-resources';
import { createV3SessionState } from './room-v3-session-state';
import { createV3SessionCommands } from './room-v3-session-commands';
import { createV3SessionRuntime } from './room-v3-session-runtime';
import { createV3SessionTransport } from './room-v3-session-transport';
import type { V3SessionOptions, V3CorrectionInput } from './room-v3-session-types';
import type { V3RasterInput } from './room-v3-prepare-raster';

export async function openRoomV3Session(options: V3SessionOptions) {
  const owner = new AbortController();
  const ports = await openV3SessionResources(options, owner.signal);
  const assertActive = () => {
    owner.signal.throwIfAborted();
    options.assertActive();
  };
  const state = createV3SessionState(options, ports, assertActive);
  const commands = createV3SessionCommands(ports, state, owner.signal, options.uuid ?? (() => crypto.randomUUID()));
  const runtime = createV3SessionRuntime(options, ports, state, owner, () => transport.disconnect());
  const transport = createV3SessionTransport(
    options,
    ports,
    state,
    assertActive,
    (message, guard) =>
      runtime.queue(async () => {
        guard();
        if (message.type === 'state') await state.state(message);
        else if (message.type === 'update') await state.update(message);
        else throw new SharedRoomFailure('operation');
        guard();
        await runtime.flags();
      }),
    runtime.fail,
  );
  let connecting: Promise<void> | undefined;
  let closing: Promise<void> | undefined;
  function connect() {
    assertActive();
    if (connecting) return connecting;
    if (runtime.snapshot().busy) return Promise.reject(new SharedRoomFailure('conflict'));
    runtime.clearError();
    runtime.setPhase('connecting');
    connecting = (async () => {
      await transport.connect();
      await runtime.queue(async () => {
        try {
          await commands.reconcile();
        } finally {
          await runtime.flags();
        }
      });
      assertActive();
      runtime.setPhase('ready');
    })()
      .catch((error) => {
        runtime.fail(error);
        if (runtime.snapshot().phase === 'connecting') runtime.setPhase('ready');
        throw error;
      })
      .finally(() => {
        connecting = undefined;
      });
    return connecting;
  }
  return {
    connect,
    status: runtime.snapshot,
    awareness: transport.awareness,
    presenceSize: state.presenceSize,
    edit(input: V3CorrectionInput) {
      const captured = structuredClone(input);
      return runtime.action(() => commands.edit(captured));
    },
    raster(input: V3RasterInput) {
      const captured = structuredClone(input);
      return runtime.action(() => commands.raster(captured));
    },
    undo: () => runtime.action(() => commands.inverse('undo')),
    redo: () => runtime.action(() => commands.inverse('redo')),
    retry: () =>
      runtime.action(async () => {
        await state.refresh();
        return commands.retry();
      }),
    close() {
      if (closing) return closing;
      owner.abort();
      runtime.setPhase('closed');
      transport.disconnect();
      transport.dispose();
      state.dispose();
      closing = Promise.allSettled([connecting, runtime.drain()]).then(() => ports.close());
      return closing;
    },
  };
}
export type RoomV3Session = Awaited<ReturnType<typeof openRoomV3Session>>;
