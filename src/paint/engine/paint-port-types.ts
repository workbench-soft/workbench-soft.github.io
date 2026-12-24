import type { LiquifySessionPort } from '../editor/liquify-port.js';
import type { TiltShiftPort } from '../editor/tilt-shift-port.js';
import type { AdvancedSettingsPort } from '../ui/advanced-settings-types.js';
import type { ColorCorrectionEditorPort } from '../ui/color-correction-panel-types.js';
import type { EditorFormRequest } from '../ui/editor-form-types.js';
import type { EditorStatusPort } from '../ui/editor-status-types.js';
import type { RegisterExportView } from '../ui/export-types.js';
import type { FileCommandPort } from '../ui/file-toolbar-types.js';
import type { InpaintDialogPort } from '../ui/inpaint-dialog-types.js';
import type { LayerControlsPort } from '../ui/layer-controls-types.js';
import type { LayerPort, RenameLayerRequest } from '../ui/layer-types.js';
import type { ModalPresencePort } from '../ui/modal-presence-types.js';
import type { PropertyActionsPort } from '../ui/property-actions-types.js';
import type { RecentDialogPort } from '../ui/recent-dialog-types.js';
import type { ToolPalettePort } from '../ui/tool-palette-types.js';
import type { ToolSettingsPort } from '../ui/tool-settings-types.js';
import type { UpscaleDialogPort } from '../ui/upscale-dialog-types.js';
import type { ViewportPort } from '../ui/viewport-types.js';
import type { DropChoiceRequest } from './file-drop-policy.js';
import type { PropertyPresentationPort } from './property-presentation-types.js';

// Views that React registers and the engine calls with a request.
export type PaintViews = {
  'drop-image': (request: DropChoiceRequest) => void;
  'editor-form': (request: EditorFormRequest) => void;
  'rename-layer': (request: RenameLayerRequest) => void;
};

// Ports that the engine registers and React connects to.
export type PaintPorts = {
  'advanced-settings': AdvancedSettingsPort;
  'color-correction': ColorCorrectionEditorPort;
  'editor-status': EditorStatusPort;
  'export-view': RegisterExportView;
  'file-port': FileCommandPort;
  'inpaint-dialog': InpaintDialogPort;
  'layer-controls': LayerControlsPort;
  'layer-port': LayerPort;
  'liquify-session': LiquifySessionPort;
  'modal-presence': ModalPresencePort;
  'property-actions': PropertyActionsPort;
  'property-presentation': PropertyPresentationPort;
  'recent-dialog': RecentDialogPort;
  'tilt-shift': TiltShiftPort;
  'tool-palette': ToolPalettePort;
  'tool-settings': ToolSettingsPort;
  'upscale-dialog': UpscaleDialogPort;
  'viewport-port': ViewportPort;
};

export type PaintPortName = keyof PaintPorts;
type Registered = PaintPorts & PaintViews;

// Names outside the map, such as the shared-room ports, still accept any object.
export type RegisteredPaintPort<Name extends string> = Name extends keyof Registered ? Registered[Name] : object;
export type PaintViewRequest<Name extends string> = Name extends keyof PaintViews
  ? Parameters<PaintViews[Name]>[0]
  : object;
