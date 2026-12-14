import type { AdvancedCorrectionSettings } from '../engine/color-correction-advanced-types';
import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import type { CorrectionKey } from '../engine/color-correction-schema';
import { autoPanelCorrection } from './color-correction-panel-model';

export type AutoWork = {
  source: ColorScopeInput;
  mode?: number;
  settings: AdvancedCorrectionSettings;
  locked: readonly CorrectionKey[];
};
export type AutoResult = ReturnType<typeof autoPanelCorrection>;

export function calculateAutoWork(work: AutoWork): AutoResult {
  return autoPanelCorrection(work.source, work.settings, new Set(work.locked), work.mode);
}
