import { vi } from 'vitest';

const state = vi.hoisted(() => ({
  input: {
    tool: 'smart',
    gesture: null,
    selected: false,
    smartPickedLayer: null,
    smartRequest: 7,
    smartPending: false,
    source: null,
    sampling: false,
  },
  model: { loadingProject: false, layers: [{ id: 1 }, { id: 2 }], activeId: 1 },
  shared: { sharedHold: false, sharedDocumentEdits: { pending: false } },
  mode: 'replace',
}));
vi.mock('../paint/editor/state-input.js', () => ({ input: state.input }));
vi.mock('../paint/editor/state-model.js', () => ({ model: state.model }));
vi.mock('../paint/editor/state-shared.js', () => ({ shared: state.shared }));
vi.mock('../paint/editor/state-surfaces.js', () => ({ surfaces: {} }));
vi.mock('../paint/editor/state-ui.js', () => ({ ui: {} }));
vi.mock('../paint/editor/state-view.js', () => ({ view: {} }));
vi.mock('../paint/editor/properties.js', () => ({
  advancedValue: () => state.mode,
  setAdvancedField: () => {},
  setPropertyButton: () => {},
}));
vi.mock('../paint/editor/smart-selection.js', () => ({ finishSmart: () => {} }));
vi.mock('../paint/editor/document-reset.js', () => ({ clearSelectionState: () => {}, remember: () => {} }));
vi.mock('../paint/editor/selection-preview.js', () => ({ renderOverlay: () => {} }));
vi.mock('../paint/editor/surfaces.js', () => ({ makeCanvas: () => {} }));
vi.mock('../paint/editor/document-state.js', () => ({ canEdit: () => true, activeLayer: () => state.model.layers[0] }));
vi.mock('../paint/editor/document-raster.js', () => ({ settleOpacity: () => {}, renderDocument: () => {} }));
vi.mock('../paint/editor/shared-access.js', () => ({ beginSharedEdit: () => true }));
vi.mock('../paint/editor/document-capture.js', () => ({
  bindActive: () => {},
  documentState: () => {},
  refreshDirtyState: () => {},
}));
vi.mock('../paint/editor/document-restore.js', () => ({ restore: () => {} }));
vi.mock('../paint/editor/tool-settings.js', () => ({ say: () => {} }));
vi.mock('../paint/editor/tool-palette.js', () => ({ updateGuide: () => {} }));
vi.mock('../paint/editor/layer-presentation.js', () => ({ renderLayers: () => {} }));
vi.mock('../paint/editor/shared-layer-actions.js', () => ({
  changeSharedLayer: () => false,
  sharedLayerAccess: () => ({ allowed: true }),
}));
import { maskMode } from '../paint/editor/selection-state';
import { selectLayer } from '../paint/editor/layer-actions';

export function selectionAdapter(tool = 'smart', mode = 'replace') {
  Object.assign(state.input, { tool, smartRequest: 7, selected: false, smartPending: false });
  state.model.activeId = 1;
  state.mode = mode;
  return { maskMode, selectLayer, input: state.input };
}
