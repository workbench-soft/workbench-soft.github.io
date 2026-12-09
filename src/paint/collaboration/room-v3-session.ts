import { SharedRoomFailure } from './room-api';
import { openV3SessionResources } from './room-v3-session-resources';
import { createV3SessionState } from './room-v3-session-state';
import { createV3SessionCommands } from './room-v3-session-commands';
import { createV3SessionRuntime } from './room-v3-session-runtime';
import { createV3SessionTransport } from './room-v3-session-transport';
import { createV3SessionConnect } from './room-v3-session-connect';
import { createV3CheckpointCommands } from './room-v3-session-checkpoint';
import { createV3SessionResize } from './room-v3-session-resize';
import type { SharedReplacementCheckpoint } from './shared-room-replacement';
import type { ShareSource } from './share-source-types';
import type { V3SessionOptions, V3CorrectionInput, V3RestoreInput } from './room-v3-session-types';
import type { V3RasterInput } from './room-v3-prepare-raster';

export async function openRoomV3Session(options: V3SessionOptions) {
  const owner = new AbortController();
  const ports = await openV3SessionResources(options, owner.signal);
  const assertActive = () => {
    owner.signal.throwIfAborted();
    options.assertActive();
  };
  const state = createV3SessionState(options, ports, assertActive);
  const uuid = options.uuid ?? (() => crypto.randomUUID());
  const commands = createV3SessionCommands(ports, state, owner.signal, uuid);
  const generationOptions = { ports, state, signal: owner.signal, uuid, enabled: options.enableCheckpoints };
  const generation = createV3CheckpointCommands({ ...generationOptions, enableRestores: options.enableRestores });
  const resize = createV3SessionResize(generationOptions);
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
  const connection = createV3SessionConnect({
    runtime,
    transport,
    beforeConnect: () => generation.reconcile(options.epoch),
    reconcile: commands.reconcile,
  });
  const replaceGeneration = (task: typeof generation.checkpoint) =>
    runtime.action(async () => {
      const receipt = await task();
      runtime.fail(new SharedRoomFailure('generation'));
      return receipt;
    });
  let closing: Promise<void> | undefined;
  return {
    connect: connection.connect,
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
    checkpoint: () => replaceGeneration(generation.checkpoint),
    resize: (basis: SharedReplacementCheckpoint, source: ShareSource) => replaceGeneration(() => resize(basis, source)),
    listGenerations: () => runtime.action(generation.list),
    readGeneration(input: V3RestoreInput) {
      const captured = structuredClone(input);
      return runtime.action(() => generation.read(captured));
    },
    restoreGeneration(input: V3RestoreInput) {
      const captured = structuredClone(input);
      return replaceGeneration(() => generation.restore(captured));
    },
    undo: () => runtime.action(() => commands.inverse('undo')),
    redo: () => runtime.action(() => commands.inverse('redo')),
    retry: () => runtime.action(() => state.refresh().then(() => commands.retry())),
    close() {
      if (closing) return closing;
      owner.abort();
      runtime.setPhase('closed');
      transport.disconnect();
      transport.dispose();
      state.dispose();
      closing = Promise.allSettled([connection.drain(), runtime.drain()]).then(() => ports.close());
      return closing;
    },
  };
}
export type RoomV3Session = Awaited<ReturnType<typeof openRoomV3Session>>;
