import type { SharedCorrectionStack } from './shared-correction-stack';

export type CorrectionHistoryMode = 'edit' | 'undo' | 'redo';
export type CorrectionHistoryStep = {
  id: string;
  revision: number;
  before: SharedCorrectionStack | null;
  after: SharedCorrectionStack | null;
  undoneAt?: number;
};
export type CorrectionHistoryChain = {
  key: string;
  head: string;
  cursor: number;
  steps: CorrectionHistoryStep[];
};
export type CorrectionHistory = {
  version: 1;
  epoch: number;
  revision: number;
  chains: CorrectionHistoryChain[];
};
export const maxCorrectionHistorySteps = 32;
export const maxCorrectionHistoryBytes = 2_000_000;

export const sameCorrectionStack = (a: SharedCorrectionStack | null, b: SharedCorrectionStack | null) =>
  JSON.stringify(a) === JSON.stringify(b);
