import type { DBSchema } from 'idb';
import type { V3CheckpointDraft, V3CheckpointReceipt } from './room-v3-checkpoint-draft';
import type { V3GenerationRejection } from './room-v3-generation-rejection';
import type { RoomV3State } from './room-v3-state';
import type { RoomV3CommandDraft } from './room-v3-command-draft';
import type { CorrectionHistory, CorrectionHistoryMode } from './room-v3-history-types';
import type { RasterHistory, RasterHistoryPatch } from './room-v3-raster-history-types';
import type { LayerHistory } from './room-v3-layer-history-types';
import type { QueuedStroke } from './room-v3-queue-types';

export type JournalEntry = {
  key: string;
  draft: RoomV3CommandDraft;
  mode?: CorrectionHistoryMode;
  rasterBefore?: RasterHistoryPatch;
  rejected?: true;
  /** This device refused the stroke itself, so no request with it exists. */
  unsent?: true;
  receipt?: { id: string; epoch: number; revision: number };
};
export type GenerationJournalEntry = {
  draft: V3CheckpointDraft;
  receipt?: V3CheckpointReceipt;
  rejected?: V3GenerationRejection;
};
/** Undo stores of one author. A new generation or a leave clears them together. */
export const historyStores = ['history', 'rasterHistory', 'layerHistory'] as const;
export interface CorrectionJournalSchema extends DBSchema {
  pending: { key: string; value: JournalEntry };
  generation: { key: string; value: GenerationJournalEntry };
  history: { key: string; value: CorrectionHistory };
  rasterHistory: { key: string; value: RasterHistory };
  layerHistory: { key: string; value: LayerHistory };
  checkpoint: { key: string; value: RoomV3State };
  /** Strokes that wait behind `pending`, oldest first. */
  queue: { key: [string, number]; value: QueuedStroke };
  /** The confirmed document under the queued strokes, once per revision. */
  queueBase: { key: [string, number]; value: string };
}
