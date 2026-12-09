import type { AdvancedCorrectionSettings, CorrectionRecipe } from '../engine/color-correction-advanced-types';
import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import type { FullScopeSource } from './color-correction-full-scope-request';

export type CorrectionTarget = 'layer' | 'composition';
export type CorrectionOpenOptions = {
  index?: number;
  mode?: 'edit' | 'append' | 'duplicate';
  target?: CorrectionTarget;
};

// The editor owns the original, full-resolution rendering, history and revision check.
export type ColorCorrectionPanelSession = {
  target: string;
  targetKind?: 'layer' | 'selection' | 'composition';
  index: number;
  count: number;
  mode: 'edit' | 'append' | 'duplicate';
  forceDirty: boolean;
  preview: ColorScopeInput;
  fullScope?: FullScopeSource;
  initial: CorrectionRecipe;
  locale?: string;
  enabled?: boolean;
  apply: (settings: AdvancedCorrectionSettings, enabled: boolean) => void | Promise<void>;
  remove: () => Promise<void>;
  reorder: (direction: -1 | 1) => Promise<void>;
  bake?: () => Promise<void>;
  cancel: () => void;
};

export type CorrectionEdit = (settings: AdvancedCorrectionSettings) => void;
export type CorrectionOpenReason =
  | 'busy'
  | 'sharedUnsupported'
  | 'sharedReadOnly'
  | 'selectionUnsupported'
  | 'lockedHidden'
  | 'previewError';

export type ColorCorrectionEditorPort = {
  open(
    locale: string,
    options?: CorrectionOpenOptions,
  ): Promise<{ ok: true; session: ColorCorrectionPanelSession } | { ok: false; reason: CorrectionOpenReason }>;
};
