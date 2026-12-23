export type ToolBooleanKey = 'contiguous' | 'filled' | 'aligned';
export type ToolNumberKey =
  | 'size'
  | 'opacity'
  | 'brushFeather'
  | 'feather'
  | 'strength'
  | 'tolerance'
  | 'inpaintFeather';
export type ToolTextKey = ToolNumberKey | 'color';
export type ToolSettingKey = ToolTextKey | ToolBooleanKey;
export type AdvancedBooleanKey =
  | 'textBold'
  | 'textItalic'
  | 'moveAutoSelect'
  | 'snapEnabled'
  | 'rulersEnabled'
  | 'guidesEnabled'
  | 'liftFill';
export type AdvancedTextKey =
  | 'textContent'
  | 'textFont'
  | 'selectionMode'
  | 'selectionFeather'
  | 'inpaintMaskMode'
  | 'retouchTone'
  | 'smartMethod'
  | 'snapMargin'
  | 'guideAxis'
  | 'guidePosition'
  | 'smartX'
  | 'smartY'
  | 'liftColor';
export type AdvancedValues = Record<AdvancedBooleanKey, boolean> & Record<AdvancedTextKey, string>;
export type AdvancedSettingKey = keyof AdvancedValues;
export type AdvancedPatch<K extends AdvancedSettingKey> = {
  value?: AdvancedValues[K];
  disabled?: boolean;
  max?: string;
};
