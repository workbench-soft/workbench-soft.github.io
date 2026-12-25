import { SharedRoomFailure } from './room-api';
import { admitRoomV3Command } from './room-v3-command-draft';
import type { RoomV3DraftIdentity } from './room-v3-draft';
import type { openRoomV3Journal } from './room-v3-journal';
import type { LocalStroke } from './room-v3-queue-projection';
import type { NewQueuedStroke, QueuedStroke } from './room-v3-queue-types';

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
    async add(stroke: NewQueuedStroke, base: string, show: () => Promise<void>) {
      saving++;
      try {
        strokes.push(await journal.addQueued(stroke, base));
        full = false;
        await show();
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
