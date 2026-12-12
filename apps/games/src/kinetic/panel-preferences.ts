import { defaultPanelPreferences, normalizePanelPreferences, type PanelPreferences } from './panel-model.ts';

export const PANEL_STORAGE_KEY = 'kinetic.panels.v1';

export function readPanelPreferences(storage?: Pick<Storage, 'getItem'>, focused = false): PanelPreferences {
  const defaults = defaultPanelPreferences();
  if (focused) defaults.inspector.collapsed = true;
  try {
    const record: unknown = JSON.parse(storage?.getItem(PANEL_STORAGE_KEY) ?? 'null');
    if (!record || typeof record !== 'object' || !('version' in record) || record.version !== 1)
      return defaults;
    return normalizePanelPreferences(record);
  } catch {
    return defaults;
  }
}

export function savePanelPreferences(preferences: PanelPreferences, storage?: Pick<Storage, 'setItem'>) {
  try {
    storage?.setItem(PANEL_STORAGE_KEY, JSON.stringify({ version: 1, ...normalizePanelPreferences(preferences) }));
  } catch {
    // A blocked or full store never disables the current layout controls.
  }
}
