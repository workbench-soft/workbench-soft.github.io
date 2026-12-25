import { SharedRoomFailure } from './room-api';
import { prepareRoomV3Raster } from './room-v3-prepare-raster';
import type { RoomV3RasterDraft } from './room-v3-raster-draft';
import type { QueuedStroke } from './room-v3-queue-types';
import { captureRasterHistoryPatch, sameRasterPatch } from './room-v3-raster-history-patch';
import type { V3SessionResources } from './room-v3-session-resources';
import type { V3SessionState } from './room-v3-session-state';
import type { RoomV3State } from './room-v3-state';

/** Peers that save faster than this device can answer get a pause, like a lost network. */
const maxRefusals = 5;

/** Turns queued strokes into requests, one at a time and against the newest confirmed document. */
export function createV3SessionSend(ports: V3SessionResources, state: V3SessionState, retry: () => Promise<boolean>) {
  const { journal, identity, queue } = ports;
  function prepare(stroke: QueuedStroke, base: RoomV3State) {
    const { id, epoch, layerId, patch } = stroke;
    const input = { epoch, revision: base.revision, layerId, patch };
    return prepareRoomV3Raster({ identity, state: base, input, id, assertCurrent: () => state.current() });
  }
  /** No request when a peer changed these pixels, or when the layer refuses a stroke by now. */
  function prepareFree(stroke: QueuedStroke) {
    const { projection, state: current } = state.current();
    const layer = projection.raster.layers.find(({ id }) => id === stroke.layerId);
    if (!layer || !sameRasterPatch(captureRasterHistoryPatch(layer.pixels, stroke.patch), stroke.before)) return;
    try {
      return prepare(stroke, current);
    } catch (error) {
      if (error instanceof SharedRoomFailure) throw error;
    }
  }
  /** The draft shows the newest artwork under the stroke, or the original one if its layer is gone. */
  async function reject(stroke: QueuedStroke): Promise<never> {
    const current = state.current().state;
    let draft;
    try {
      draft = prepare(stroke, current);
    } catch {
      const update = await journal.queueBase(stroke.revision);
      if (!update) throw new SharedRoomFailure('storage');
      draft = prepare(stroke, { ...current, revision: stroke.revision, update });
    }
    await journal.rejectQueued(stroke, draft);
    queue.sent(stroke);
    await state.show();
    throw new SharedRoomFailure('conflict', 409);
  }
  /** Undo and Redo hold no artwork, so one that no longer applies goes. */
  async function drop(stroke: QueuedStroke) {
    await journal.removeQueued(stroke);
    queue.sent(stroke);
    await state.show();
  }
  /** False when a peer ended the step that an Undo or a Redo stands for. */
  async function promote(stroke: QueuedStroke, draft: RoomV3RasterDraft) {
    if (stroke.mode === 'edit') await journal.enqueue(draft, 'edit', stroke.before, stroke);
    else
      try {
        await journal.enqueue(draft, stroke.mode, undefined, stroke);
      } catch (error) {
        if (error instanceof SharedRoomFailure && error.code === 'conflict') return false;
        throw error;
      }
    return true;
  }
  return async function send() {
    let last = '',
      sends = 0;
    let sent = await retry();
    for (let stroke = queue.first(); stroke; stroke = queue.first()) {
      const { member, epoch } = state.current().state;
      if (member.role === 'viewer') throw new SharedRoomFailure('access');
      if (epoch !== stroke.epoch) throw new SharedRoomFailure('generation');
      const draft = prepareFree(stroke);
      if (!draft && stroke.mode === 'edit') return reject(stroke);
      sends = stroke.id === last ? sends + 1 : 1;
      if (sends > maxRefusals) throw new SharedRoomFailure('network');
      last = stroke.id;
      if (!draft || !(await promote(stroke, draft))) {
        await drop(stroke);
        continue;
      }
      queue.sent(stroke);
      sent = await retry();
    }
    return sent;
  };
}
