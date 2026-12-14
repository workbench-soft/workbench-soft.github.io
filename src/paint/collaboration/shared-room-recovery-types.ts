import type { SharedGenerationDraft } from './shared-generation-types';

export type SharedRecovery = Readonly<{
  id: string;
  projectName: string;
  pendingOperations: number;
  documentVersion?: 1 | 2 | 3;
  active?: boolean;
  updatedAt?: number;
  rejected?: boolean;
  canRecover?: boolean;
  reason?: 'access' | 'network' | 'storage' | 'commit' | 'generation';
  epoch?: number;
  latestEpoch?: number;
  generationDraft?: SharedGenerationDraft;
}>;
