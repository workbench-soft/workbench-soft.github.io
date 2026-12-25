import { SharedRoomFailure } from './room-api';
import { openV3SessionResources } from './room-v3-session-resources';
import { createV3SessionState } from './room-v3-session-state';
import { createV3SessionCommands } from './room-v3-session-commands';
import { createV3SessionRuntime } from './room-v3-session-runtime';
import { createV3SessionTransport } from './room-v3-session-transport';
import { createV3SessionConnect } from './room-v3-session-connect';
import { createV3SessionReceive } from './room-v3-session-receive';
import { createV3SessionDraw } from './room-v3-session-draw';
import { createV3SessionRetry } from './room-v3-session-retry';
import { createV3CheckpointCommands } from './room-v3-session-checkpoint';
import { createV3SessionResize } from './room-v3-session-resize';
import type { SharedReplacementCheckpoint } from './shared-room-replacement';
import type { V3RasterInput } from './room-v3-prepare-raster';
import type { ShareSource } from './share-source-types';
import type { V3SessionOptions, V3SessionStatus, V3RestoreInput } from './room-v3-session-types';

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
  const changed = (status: V3SessionStatus) => {
    options.changed?.(status);
    retry.changed(status);
    draw.changed(status);
  };
  const runtime = createV3SessionRuntime({ ...options, changed }, ports, state, owner, () => transport.disconnect());
  const transport = createV3SessionTransport(
    options,
    ports,
    state,
    assertActive,
    createV3SessionReceive(state, () => runtime),
    runtime.fail,
  );
  const connection = createV3SessionConnect({
    runtime,
    transport,
    beforeConnect: () => generation.reconcile(options.epoch),
    reconcile: commands.reconcile,
  });
  const retry = createV3SessionRetry(options, runtime.snapshot, connection.connect, runtime.fail);
  const draw = createV3SessionDraw({ ports, state, runtime, uuid, send: commands.send });
  const replaceGeneration = (task: typeof generation.checkpoint) =>
    runtime.action(async () => {
      const receipt = await task();
      runtime.fail(new SharedRoomFailure('generation'));
      return receipt;
    });
  const submit =
    <Input, Result>(task: (input: Input) => Promise<Result>) =>
    (input: Input) => {
      const captured = structuredClone(input);
      return runtime.action(() => task(captured));
    };
  let closing: Promise<void> | undefined;
  return {
    connect: connection.connect,
    status: runtime.snapshot,
    awareness: transport.awareness,
    presenceSize: state.presenceSize,
    edit: submit(commands.edit),
    raster: (input: V3RasterInput) => draw.raster(structuredClone(input)),
    layers: submit(commands.layers),
    document: submit(commands.document),
    checkpoint: () => replaceGeneration(generation.checkpoint),
    resize: (basis: SharedReplacementCheckpoint, source: ShareSource) => replaceGeneration(() => resize(basis, source)),
    listGenerations: () => runtime.action(generation.list),
    readGeneration: submit(generation.read),
    restoreGeneration(input: V3RestoreInput) {
      const captured = structuredClone(input);
      return replaceGeneration(() => generation.restore(captured));
    },
    undo: () => runtime.action(() => commands.inverse('undo')),
    redo: () => runtime.action(() => commands.inverse('redo')),
    retry: () => runtime.action(() => state.refresh().then(() => commands.send())),
    close() {
      if (closing) return closing;
      owner.abort();
      runtime.setPhase('closed');
      retry.dispose();
      transport.disconnect();
      transport.dispose();
      state.dispose();
      closing = Promise.allSettled([connection.drain(), runtime.drain()]).then(() => ports.close());
      return closing;
    },
  };
}
export type RoomV3Session = Awaited<ReturnType<typeof openRoomV3Session>>;
