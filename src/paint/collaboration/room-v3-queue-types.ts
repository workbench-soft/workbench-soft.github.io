import type { CorrectionHistoryMode } from './room-v3-history-types';
import { rasterHistoryBytes, type RasterHistoryPatch } from './room-v3-raster-history-types';

/** A finished stroke that no request carries yet. */
export type QueuedStroke = {
  key: string;
  order: number;
  /** The operation keeps this ID from the queue to the room. */
  id: string;
  mode: CorrectionHistoryMode;
  epoch: number;
  /** The confirmed revision under the stroke. Its document sits in `queueBase`. */
  revision: number;
  layerId: string;
  patch: RasterHistoryPatch;
  /** The pixels that the author saw under the stroke, with older unsent strokes. */
  before: RasterHistoryPatch;
};
export type NewQueuedStroke = Omit<QueuedStroke, 'key' | 'order'>;

export const maxQueuedStrokes = 500;
export const maxQueuedBytes = 64_000_000;

const strokeBytes = ({ patch, before }: NewQueuedStroke) => rasterHistoryBytes(patch) + rasterHistoryBytes(before);

export function queueFits(queue: readonly QueuedStroke[], next: NewQueuedStroke) {
  const bytes = queue.reduce((sum, stroke) => sum + strokeBytes(stroke), strokeBytes(next));
  return queue.length < maxQueuedStrokes && bytes <= maxQueuedBytes;
}

export const queueRange = (key: string) => IDBKeyRange.bound([key, -Infinity], [key, Infinity]);
