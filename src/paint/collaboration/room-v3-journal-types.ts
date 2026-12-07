import type { DBSchema } from 'idb';
import type { RoomV3State } from './room-v3-state';
import type { RoomV3CommandDraft } from './room-v3-command-draft';
import type { CorrectionHistory, CorrectionHistoryMode } from './room-v3-history-types';

export type JournalEntry = {
  key: string;
  draft: RoomV3CommandDraft;
  mode?: CorrectionHistoryMode;
  receipt?: { id: string; epoch: number; revision: number };
};
export interface CorrectionJournalSchema extends DBSchema {
  pending: { key: string; value: JournalEntry };
  history: { key: string; value: CorrectionHistory };
  checkpoint: { key: string; value: RoomV3State };
}
