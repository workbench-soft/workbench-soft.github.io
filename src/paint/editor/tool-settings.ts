import { input } from './state-input.js';
import { model } from './state-model.js';
import { ui } from './state-ui.js';
import { initialToolState } from '../../../public/paint/modules/tool-settings.js';
import type { ToolBooleanKey, ToolTextKey, ToolNumberKey, ToolSettingKey } from './setting-types';

export function toolValue(id: ToolBooleanKey): boolean;
export function toolValue(id: ToolTextKey): string;
export function toolValue(id: ToolSettingKey): string | boolean;
export function toolValue(id: ToolSettingKey): string | boolean {
  const value = ui.toolSettingsPort?.getValue(id) ?? ui.toolDefaults[id];
  if (id === 'contiguous' || id === 'filled' || id === 'aligned') {
    if (typeof value === 'boolean') return value;
  } else if (typeof value === 'string') return value;
  throw new TypeError(`Invalid tool setting: ${id}`);
}

export function value(id: ToolNumberKey) {
  return Number(toolValue(id));
}

export function say(message: string | null | undefined) {
  ui.editorStatus.set('status', message ?? '');
}

export function initializeToolSettings() {
  input.shapes = new Set(['rect', 'ellipse', 'line', 'arrow']);
  input.selections = new Set(['rectSelect', 'ellipseSelect', 'lasso']);
  ui.toolDefaults = initialToolState();
  model.maxPixels = 8000000;
  model.maxLayerPixels = 32000000;
  model.maxLayers = 32;
}
