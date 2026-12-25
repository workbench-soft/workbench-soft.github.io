import { SharedRoomFailure } from './room-api';
import { prepareRoomV3Raster, type V3RasterInput } from './room-v3-prepare-raster';
import { prepareRoomV3Layer, type V3LayerInput } from './room-v3-prepare-layer';
import { prepareRoomV3HistoryCorrection } from './room-v3-history-command';
import { captureRasterHistoryPatch, sameRasterPatch } from './room-v3-raster-history-patch';
import { planCombinedHistory } from './room-v3-combined-history-plan';
import type { V3SessionState } from './room-v3-session-state';
import type { V3SessionResources } from './room-v3-session-resources';
import type { RoomV3State } from './room-v3-state';

export function createV3HistoryCommands(options: {
  ports: V3SessionResources;
  state: V3SessionState;
  signal: AbortSignal;
  uuid: () => string;
  guard: (epoch: number, revision: number) => void;
  writable: () => Promise<RoomV3State>;
  retry: () => Promise<boolean>;
}) {
  const { ports, state, signal, uuid, guard, writable, retry } = options;
  const { journal, identity, cache } = ports;
  const pixels = (layerId: string) => {
    const layer = state.current().projection.raster.layers.find((item) => item.id === layerId);
    if (!layer) throw new SharedRoomFailure('conflict');
    return layer.pixels;
  };
  function prepare(current: RoomV3State, input: V3RasterInput) {
    guard(input.epoch, input.revision);
    return prepareRoomV3Raster({
      identity,
      state: current,
      input,
      id: uuid(),
      assertCurrent: () => guard(input.epoch, input.revision),
    });
  }
  function prepareLayer(current: RoomV3State, input: V3LayerInput) {
    guard(input.epoch, input.revision);
    const assertCurrent = () => guard(input.epoch, input.revision);
    return prepareRoomV3Layer({ identity, state: current, input, id: uuid(), assertCurrent });
  }
  return {
    async layers(input: V3LayerInput) {
      // As with a stroke, the finished edit is saved before any request.
      if ((await journal.read()) || (await journal.readGeneration())) throw new SharedRoomFailure('conflict');
      await journal.enqueue(prepareLayer(state.current().state, input), 'edit');
      return retry();
    },
    async raster(input: V3RasterInput) {
      // Persist the exact gesture against the admitted base before any HTTP
      // refresh. A lost connection must not discard a completed stroke.
      if ((await journal.read()) || (await journal.readGeneration())) throw new SharedRoomFailure('conflict');
      const current = state.current().state;
      const draft = prepare(current, input);
      const before = captureRasterHistoryPatch(pixels(input.layerId), input.patch);
      if (sameRasterPatch(before, input.patch)) return false;
      await journal.enqueue(draft, 'edit', before);
      return retry();
    },
    async inverse(direction: 'undo' | 'redo') {
      const current = await writable();
      const histories = await journal.histories();
      const snapshot = state.current().projection.snapshot;
      const selected = planCombinedHistory(histories, snapshot, identity.memberId, current.revision, direction);
      if (!selected) return false;
      if (selected.kind === 'raster') {
        const { plan } = selected;
        if (!sameRasterPatch(captureRasterHistoryPatch(pixels(plan.layerId), plan.expected), plan.expected))
          throw new SharedRoomFailure('conflict');
        const draft = prepare(current, {
          epoch: current.epoch,
          revision: current.revision,
          layerId: plan.layerId,
          patch: plan.patch,
        });
        await journal.enqueue(draft, direction);
      } else if (selected.kind === 'layer') {
        const { epoch, revision } = current;
        await journal.enqueue(prepareLayer(current, { epoch, revision, fields: selected.plan.edits }), direction);
      } else {
        const prepared = await prepareRoomV3HistoryCorrection({
          identity,
          state: current,
          history: histories.correction,
          floor: selected.floor,
          direction,
          id: uuid(),
          ensureAssets: (manifest) => cache.ensure(manifest, signal),
          assertCurrent: () => guard(current.epoch, current.revision),
        });
        if (!prepared) return false;
        await journal.enqueue(prepared.draft, direction);
      }
      return retry();
    },
  };
}
