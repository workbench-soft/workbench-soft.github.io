import type { DBSchema } from 'idb';
import type { RoomV3CorrectionDraft } from './room-v3-draft';
import type { CorrectionHistory, CorrectionHistoryMode } from './room-v3-history-types';

export type JournalEntry = {
  key: string;
  draft: RoomV3CorrectionDraft;
  mode?: CorrectionHistoryMode;
  receipt?: { id: string; epoch: number; revision: number };
};
export interface CorrectionJournalSchema extends DBSchema {
  pending: { key: string; value: JournalEntry };
  history: { key: string; value: CorrectionHistory };
}
