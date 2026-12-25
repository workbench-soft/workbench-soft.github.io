import { SharedRoomFailure } from './room-api';
import { admitRoomV3Command } from './room-v3-command-draft';
import type { RoomV3DraftIdentity } from './room-v3-draft';
import type { openRoomV3Journal } from './room-v3-journal';
import type { CorrectionHistoryMode } from './room-v3-history-types';
import type { LocalStroke } from './room-v3-queue-projection';
import type { NewQueuedStroke, QueuedStroke } from './room-v3-queue-types';

/** One unsent stroke as the author's history sees it. */
export type V3UnsentStep = LocalStroke & { mode: CorrectionHistoryMode; before?: LocalStroke['patch'] };
type Added = { stroke: NewQueuedStroke; base: string };
type Journal = Awaited<ReturnType<typeof openRoomV3Journal>>;

/** The saved strokes of this tab in memory, so that each new one costs one write. */
export async function openV3SessionQueue(journal: Journal, identity: RoomV3DraftIdentity) {
  const strokes: QueuedStroke[] = await journal.readQueue();
  let saving = 0,
    full = false;
  return {
    first: () => strokes[0],
    has: (id: string) => strokes.some((stroke) => stroke.id === id),
    /** Older strokes free their space when they are sent, so a full queue opens again. */
    status: () => ({ queued: strokes.length, saving: saving > 0, full }),
    /** What the editor shows on top of the confirmed document. A rejected draft has its own copy. */
    async unsent(): Promise<LocalStroke[]> {
      const head = await journal.read();
      if (!head || head.rejected) return [...strokes];
      const command = admitRoomV3Command(head.draft, identity);
      return command.kind === 'raster' ? [command.value.operation, ...strokes] : [...strokes];
    },
    /** The unsent strokes in order, or null when the saved request is no stroke or was rejected. */
    async steps(): Promise<V3UnsentStep[] | null> {
      const head = await journal.read();
      if (!head) return [...strokes];
      const command = admitRoomV3Command(head.draft, identity);
      if (head.rejected || command.kind !== 'raster' || !head.mode) return null;
      const { id, layerId, patch } = command.value.operation;
      return [{ id, layerId, patch, mode: head.mode, before: head.rasterBefore }, ...strokes];
    },
    /** Counts as saving from the first moment, so a second one can't start meanwhile. */
    async add(make: () => Promise<Added | null>, show: () => Promise<void>) {
      saving++;
      try {
        const added = await make();
        if (!added) return false;
        strokes.push(await journal.addQueued(added.stroke, added.base));
        full = false;
        await show();
        return true;
      } catch (error) {
        if (error instanceof SharedRoomFailure && error.code === 'storage') full = true;
        throw error;
      } finally {
        saving--;
      }
    },
    returned: (stroke: QueuedStroke) => void strokes.unshift(stroke),
    sent(stroke: QueuedStroke) {
      strokes.splice(strokes.indexOf(stroke), 1);
      full = false;
    },
  };
}
export type V3SessionQueue = Awaited<ReturnType<typeof openV3SessionQueue>>;
