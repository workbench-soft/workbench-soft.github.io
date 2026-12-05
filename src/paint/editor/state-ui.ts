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
  editorStatus!: EditorStatus;
  propertyPresentation!: EditorPropertyPresentation;
  fileCommandPort!: FilePublication;
  viewportCommandPort!: ViewportPublication;
  layerControlsPort!: LayerControlsPublication;
  toolPalettePort!: ToolPalettePublication;
  propertyActionsPort!: EditorPropertyActions;
  advancedSettingsPort!: EditorAdvancedSettings;
  toolSettingsPort!: EditorToolSettings;
  toolDefaults!: ToolSettingsState;
  layerActions!: LayerActions;
  renderLayerList!: ((layers: Layer[], activeId: number, refreshActive?: boolean) => void) | null;
  layerPort!: LayerPublication;
  layerControlCommands!: LayerControlsPort['commands']['actions'];
  layerControls!: LayerControlsPort['commands'];
  releaseNativeLayerControls!: () => void;
  altKey!: string;
  cloneButton!: HTMLElement | null;
  commandKey!: string;
  exporter!: EditorExport;
  download!: () => void;
  nativePaletteStops!: Array<() => void>;
  releaseNativeFileCommands!: () => void;
  nativeViewportStops!: Array<() => void>;
}

export const ui = new UiState();
