export type SettingValue = string | boolean;
export type ToolSettingsState = Record<string, SettingValue>;

export type ToolSettingsPort = {
  getState: () => ToolSettingsState;
  apply: (id: string, value: SettingValue) => void;
  subscribe: (listener: (id: string, value: SettingValue) => void) => () => unknown;
};
