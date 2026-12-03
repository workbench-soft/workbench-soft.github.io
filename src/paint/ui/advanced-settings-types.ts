export type AdvancedFieldState = { value: string | boolean; disabled: boolean; max?: string };
export type AdvancedSettingsState = Record<string, AdvancedFieldState>;
export type AdvancedSettingsPort = {
  claimReact?: () => void;
  getState: () => AdvancedSettingsState;
  apply: (id: string, value: string | boolean) => void;
  subscribe: (listener: (id: string, state: AdvancedFieldState) => void) => () => unknown;
};
export type AdvancedField = {
  id: string;
  kind: 'select' | 'checkbox' | 'textarea' | 'text' | 'number' | 'color';
  options: { value: string; label: string }[];
  list?: string;
  describedBy?: string;
  placeholder?: string;
  rows?: number;
  min?: string;
  max?: string;
  step?: string;
  required?: boolean;
};
