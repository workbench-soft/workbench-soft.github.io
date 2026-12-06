import type { AdvancedCorrectionSettings, CorrectionRecipe } from '../engine/color-correction-advanced-types';
import type { ColorScopeInput } from '../engine/color-correction-scope-types';

// The editor owns the original, full-resolution rendering, history and revision check.
// The panel receives only a bounded preview and returns a validated editable recipe.
export type ColorCorrectionPanelSession = {
  target: string;
  targetKind?: 'layer' | 'selection';
  preview: ColorScopeInput;
  initial: CorrectionRecipe;
  locale?: string;
  enabled?: boolean;
  apply: (settings: AdvancedCorrectionSettings, enabled: boolean) => void | Promise<void>;
  cancel: () => void;
};

export type CorrectionEdit = (settings: AdvancedCorrectionSettings) => void;

export type CorrectionOpenReason =
  | 'busy'
  | 'sharedUnsupported'
  | 'selectionUnsupported'
  | 'lockedHidden'
  | 'previewError';
export type ColorCorrectionEditorPort = {
  open(
    locale: string,
  ): { ok: true; session: ColorCorrectionPanelSession } | { ok: false; reason: CorrectionOpenReason };
};
