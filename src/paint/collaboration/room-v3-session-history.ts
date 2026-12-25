import { SharedRoomFailure } from './room-api';
import { prepareRoomV3Raster, type V3RasterInput } from './room-v3-prepare-raster';
import { createV3LayerSession, type V3EditSession } from './room-v3-session-layers';
import { prepareRoomV3HistoryCorrection } from './room-v3-history-command';
import { captureRasterHistoryPatch, sameRasterPatch } from './room-v3-raster-history-patch';
import { planCombinedHistory } from './room-v3-combined-history-plan';

import type { RoomAssetInput } from './room-project-types';
import { inverseV3Result } from './room-v3-result-inverse';
import type { RoomV3State } from './room-v3-state';

export function createV3HistoryCommands(options: V3EditSession & { writable: () => Promise<RoomV3State> }) {
  const { ports, state, signal, uuid, guard, writable, retry } = options;
  const { journal, identity, cache, writer } = ports;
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
  const edits = createV3LayerSession(options);
  return {
    ...edits,
    async raster(input: V3RasterInput) {
      // Persist the exact gesture against the admitted base before any HTTP
      // refresh. A lost connection must not discard a completed stroke.
      await edits.requireFree();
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
        const { edits: fields, stepId } = selected.plan;
        const undo = direction === 'undo';
        const stage = (asset: RoomAssetInput) => writer.stage(asset, signal);
        const result = selected.plan.result
          ? await inverseV3Result({ snapshot, operationId: stepId, undo, read: cache.read, stage, signal })
          : undefined;
        await journal.enqueue(edits.prepareLayer(current, { epoch, revision, fields, result }), direction);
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
