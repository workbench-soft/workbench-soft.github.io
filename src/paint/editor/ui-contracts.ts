import type { EditorStatusId, EditorStatusPort } from '../ui/editor-status-types';
import type { ToolSettingsPort } from '../ui/tool-settings-types';
import type { AdvancedSettingsPort, AdvancedFieldState } from '../ui/advanced-settings-types';
import type { PropertyButtonState } from '../ui/property-actions-types';
import type { PropertyPresentationPort } from '../ui/property-panel-types';
import type { initialPropertyButtons } from '../../../public/paint/modules/property-button-schema.js';
import type { Point } from './types';

export type PropertyActionId = keyof ReturnType<typeof initialPropertyButtons>;
export type EditorPropertyActions = {
  update(id: PropertyActionId, patch: Partial<PropertyButtonState>): void;
  publish(commands: Record<PropertyActionId, () => unknown>): void;
};
export type EditorStatus = EditorStatusPort & {
  set(id: EditorStatusId, message: string): void;
  publish(target: EventTarget): void;
};
export type EditorToolSettings = ToolSettingsPort & { getValue(id: string): unknown };
export type EditorAdvancedSettings = AdvancedSettingsPort & {
  getValue(id: string): unknown;
  update(id: string, patch: Partial<AdvancedFieldState>): void;
  publish(): void;
};
export type EditorPropertyPresentation = PropertyPresentationPort & {
  setTool(
    tool: string,
    selection: boolean,
    shape: boolean,
    alt: string,
    command: string,
    sampling: boolean,
    source: Point | null,
  ): void;
  setModifiers(modifiers: Record<string, boolean>): void;
  setLiftFill(enabled: boolean): void;
  setSmartProgress(message: string): void;
  publish(target: EventTarget): void;
};
