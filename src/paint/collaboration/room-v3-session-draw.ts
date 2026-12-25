import { SharedRoomFailure } from './room-api';
import { prepareRoomV3Raster, type V3RasterInput } from './room-v3-prepare-raster';
import { captureRasterHistoryPatch, sameRasterPatch } from './room-v3-raster-history-patch';
import type { createV3SessionRuntime } from './room-v3-session-runtime';
import type { V3SessionResources } from './room-v3-session-resources';
import type { V3SessionState } from './room-v3-session-state';
import type { V3SessionStatus } from './room-v3-session-types';

/** `queued` means that the stroke is safe on this device and goes out later. */
export type V3StrokeResult = boolean | 'queued';

type Direction = 'undo' | 'redo';

export function createV3SessionDraw(options: {
  ports: V3SessionResources;
  state: V3SessionState;
  runtime: ReturnType<typeof createV3SessionRuntime>;
  uuid: () => string;
  send: () => Promise<boolean>;
}) {
  const { ports, state, runtime, uuid, send } = options;
  const { queue, identity } = ports;
  /** Runs in the same tick as the end of the stroke, while the pixels under it are still known. */
  function capture(input: V3RasterInput) {
    const current = state.current().state;
    const { epoch, revision, layerId, patch } = input;
    const assertCurrent = () => {
      if (current.member.role === 'viewer') throw new SharedRoomFailure('access');
      if (current.epoch !== epoch || current.revision !== revision) throw new SharedRoomFailure('conflict');
    };
    const id = uuid();
    // A stroke that the service would refuse for its size or its layer isn't kept.
    prepareRoomV3Raster({ identity, state: current, input, id, assertCurrent });
    const pixels = state.pixels(layerId);
    if (!pixels) throw new SharedRoomFailure('conflict');
    const before = captureRasterHistoryPatch(pixels, patch);
    if (sameRasterPatch(before, patch)) return;
    return { stroke: { id, mode: 'edit' as const, epoch, revision, layerId, patch, before }, base: current.update };
  }
  async function save(make: Parameters<typeof queue.add>[0]): Promise<V3StrokeResult> {
    const adding = queue.add(make, state.show);
    runtime.emit();
    // A saved stroke is announced by its own send, so no status goes out before it.
    let added = false;
    try {
      added = await adding;
    } finally {
      if (!added) runtime.emit();
    }
    if (!added) return false;
    const { phase, busy } = runtime.snapshot();
    if (phase !== 'ready' || busy) {
      // The answer waits for the history, so the Undo button is right at once.
      await runtime.flags().catch(runtime.emit);
      return 'queued';
    }
    return runtime.action(send).catch((error) => {
      if (error instanceof SharedRoomFailure && error.code === 'network') return 'queued' as const;
      throw error;
    });
  }
  async function raster(input: V3RasterInput) {
    runtime.assertActive();
    if (!runtime.snapshot().accepts) throw new SharedRoomFailure('conflict');
    const captured = capture(input);
    return captured ? save(async () => captured) : false;
  }
  /** Takes back or repeats an own stroke without a connection. */
  async function inverse(mode: Direction) {
    const { epoch, revision, update } = state.current().state;
    const plan = await state.history.stroke(mode);
    const pixels = plan && state.pixels(plan.layerId);
    if (!pixels || !sameRasterPatch(captureRasterHistoryPatch(pixels, plan.expected), plan.expected)) return null;
    const { layerId, patch, expected } = plan;
    return { stroke: { id: uuid(), mode, epoch, revision, layerId, patch, before: expected }, base: update };
  }
  async function step(direction: Direction, online: (direction: Direction) => Promise<boolean>) {
    runtime.assertActive();
    const { offline, canUndo, canRedo } = runtime.snapshot();
    if (!offline) return runtime.action(() => online(direction));
    if (!(direction === 'undo' ? canUndo : canRedo)) throw new SharedRoomFailure('conflict');
    return save(() => inverse(direction));
  }
  return {
    raster,
    step,
    /** Strokes that arrived during another action go out once it ends. */
    changed({ phase, busy, saving, queued, error }: V3SessionStatus) {
      if (phase === 'ready' && !busy && !saving && queued && !error) void runtime.action(send).catch(() => {});
    },
  };
}
