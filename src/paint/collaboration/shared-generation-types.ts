import type { RetainedGenerationInfo } from '../../../apps/paint/src/protocol';

export type SharedGeneration = Readonly<RetainedGenerationInfo>;
export type SharedGenerations = Readonly<{
  epoch: number;
  revision: number;
  retained: readonly SharedGeneration[];
}>;

export type SharedGenerationDraft = Readonly<{
  reason: 'resize' | 'checkpoint' | 'restore';
  retryable: boolean;
  discardable?: boolean;
  acknowledged?: boolean;
  rejected?: boolean;
  requestId?: string;
}>;
