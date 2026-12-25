import { SharedRoomFailure } from './room-api';
import { prepareRoomV3Raster, type V3RasterInput } from './room-v3-prepare-raster';
import { captureRasterHistoryPatch, sameRasterPatch } from './room-v3-raster-history-patch';
import type { createV3SessionRuntime } from './room-v3-session-runtime';
import type { V3SessionResources } from './room-v3-session-resources';
import type { V3SessionState } from './room-v3-session-state';
import type { V3SessionStatus } from './room-v3-session-types';

/** `queued` means that the stroke is safe on this device and goes out later. */
export type V3StrokeResult = boolean | 'queued';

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
  async function raster(input: V3RasterInput): Promise<V3StrokeResult> {
    runtime.assertActive();
    if (!runtime.snapshot().accepts) throw new SharedRoomFailure('conflict');
    const captured = capture(input);
    if (!captured) return false;
    const adding = queue.add(captured.stroke, captured.base, state.show);
    runtime.emit();
    await adding.catch((error) => {
      runtime.emit();
      throw error;
    });
    const { phase, busy } = runtime.snapshot();
    if (phase !== 'ready' || busy) {
      runtime.emit();
      return 'queued';
    }
    return runtime.action(send).catch((error) => {
      if (error instanceof SharedRoomFailure && error.code === 'network') return 'queued' as const;
      throw error;
    });
  }
  return {
    raster,
    /** Strokes that arrived during another action go out once it ends. */
    changed({ phase, busy, saving, queued, error }: V3SessionStatus) {
      if (phase === 'ready' && !busy && !saving && queued && !error) void runtime.action(send).catch(() => {});
    },
  };
}
