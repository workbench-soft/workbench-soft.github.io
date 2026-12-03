import type { ToolSettingsPort } from './tool-settings-types';

export type AdvancedSettingsPort = ToolSettingsPort;
export type AdvancedField = {
  id: string;
  kind: 'select' | 'checkbox' | 'textarea' | 'text';
  options: { value: string; label: string }[];
  list?: string;
  describedBy?: string;
  placeholder?: string;
  rows?: number;
};
