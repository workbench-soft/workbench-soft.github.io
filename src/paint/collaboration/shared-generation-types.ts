import type { RetainedGenerationInfo } from '../../../apps/paint/src/protocol';

export type SharedGeneration = Readonly<RetainedGenerationInfo>;
export type SharedGenerations = Readonly<{
  epoch: number;
  revision: number;
  retained: readonly SharedGeneration[];
}>;
