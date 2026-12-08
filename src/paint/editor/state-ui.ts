import type { LayerActions } from '../ui/layer-types';
import type { LayerControlsPort } from '../ui/layer-controls-types';
import type { ToolSettingsState } from '../ui/tool-settings-types';
import type {
  EditorStatus,
  EditorPropertyPresentation,
  EditorPropertyActions,
  EditorAdvancedSettings,
  EditorToolSettings,
} from './ui-contracts';
import type { Layer } from './types';
import type {
  FilePublication,
  ViewportPublication,
  LayerControlsPublication,
  ToolPalettePublication,
  LayerPublication,
  EditorExport,
} from './ui-publication-types';

// Initialized in dependency order by the editor entry point.
class UiState {
  declare editorStatus: EditorStatus;
  declare propertyPresentation: EditorPropertyPresentation;
  declare fileCommandPort: FilePublication;
  declare viewportCommandPort: ViewportPublication;
  declare layerControlsPort: LayerControlsPublication;
  declare toolPalettePort: ToolPalettePublication;
  declare propertyActionsPort: EditorPropertyActions;
  declare advancedSettingsPort: EditorAdvancedSettings;
  declare toolSettingsPort: EditorToolSettings;
  declare toolDefaults: ToolSettingsState;
  declare layerActions: LayerActions;
  declare renderLayerList: ((layers: Layer[], activeId: number, refreshActive?: boolean) => void) | null;
  declare layerPort: LayerPublication;
  declare layerControlCommands: LayerControlsPort['commands']['actions'];
  declare layerControls: LayerControlsPort['commands'];
  declare releaseNativeLayerControls: () => void;
  declare altKey: string;
  declare cloneButton: HTMLElement | null;
  declare commandKey: string;
  declare exporter: EditorExport;
  declare download: () => void;
  declare nativePaletteStops: Array<() => void>;
  declare releaseNativeFileCommands: () => void;
  declare nativeViewportStops: Array<() => void>;
}

export const ui = new UiState();
