import { admitRoomV3Command } from './room-v3-command-draft';
import { planCombinedHistory } from './room-v3-combined-history-plan';
import type { JournalEntry } from './room-v3-journal-types';
import type { NewQueuedStroke } from './room-v3-queue-types';
import { captureRasterHistoryPatch, sameRasterPatch } from './room-v3-raster-history-patch';
import type { V3SessionResources } from './room-v3-session-resources';
import type { V3SessionState } from './room-v3-session-state';

/**
 * Takes a refused stroke back into the queue when the peers left its pixels alone.
 * The service keeps a receipt for each accepted ID, so its refusal proves that the
 * stroke didn't land. The same ID can then go out on the newest document.
 */
export function createV3SessionRequeue({ journal, identity, queue }: V3SessionResources, state: V3SessionState) {
  async function strokeOf(entry: JournalEntry): Promise<NewQueuedStroke | undefined> {
    const command = admitRoomV3Command(entry.draft, identity);
    const { mode, draft } = entry;
    if (command.kind !== 'raster' || !mode) return;
    const { id, epoch, layerId, patch } = command.value.operation;
    let before = entry.rasterBefore;
    if (mode !== 'edit') {
      const { projection, state: current } = state.current();
      const histories = await journal.histories();
      const next = planCombinedHistory(histories, projection.snapshot, identity.memberId, current.revision, mode);
      if (next?.kind === 'raster' && next.plan.layerId === layerId && sameRasterPatch(next.plan.patch, patch))
        before = next.plan.expected;
    }
    return before && { id, mode, epoch, revision: draft.commit.expectedRevision, layerId, patch, before };
  }
  return async function requeue(entry: JournalEntry) {
    const stroke = await strokeOf(entry);
    if (!stroke) return false;
    const { raster, snapshot } = state.current().projection;
    const layer = raster.layers.find(({ id }) => id === stroke.layerId);
    if (
      !layer ||
      snapshot.raster.operations.some(({ id }) => id === stroke.id) ||
      !sameRasterPatch(captureRasterHistoryPatch(layer.pixels, stroke.patch), stroke.before)
    )
      return false;
    queue.returned(await journal.requeue(stroke, entry.draft.base));
    return true;
  };
}
