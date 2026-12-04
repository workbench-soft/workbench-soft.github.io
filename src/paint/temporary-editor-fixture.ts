import { vi } from 'vitest';
import { initializeInputState } from './editor/input-state';
import { initializePointerState } from './editor/pointer-state';
import { initializeSharedAccess } from './editor/shared-access';
import { input } from './editor/state-input';
import { model } from './editor/state-model';
import { shared } from './editor/state-shared';
import { surfaces } from './editor/state-surfaces';
import { ui } from './editor/state-ui';
import { view } from './editor/state-view';
import type { DocumentV2EditorCommands } from './collaboration/document-v2-editor-types';

vi.mock('./editor/tool-settings', () => ({ say: vi.fn(), value: () => 16, toolValue: () => '#000000' }));
vi.mock('./editor/pointer-modifiers', () => ({ refreshModifierHints: vi.fn(), syncModifiers: vi.fn() }));
vi.mock('./editor/properties', () => ({ setAdvancedField: vi.fn(), setPropertyButton: vi.fn() }));
vi.mock('./editor/smart-selection', () => ({ finishSmart: vi.fn(), refreshSmartCursor: vi.fn() }));
vi.mock('./editor/pointer-indicators', () => ({ refreshCloneIndicators: vi.fn() }));
vi.mock('./editor/selection-state', () => ({ clearMask: vi.fn(), refreshSelectionHandles: vi.fn() }));
vi.mock('./editor/inpaint-dialog', () => ({ cancelAi: vi.fn(), openAi: vi.fn() }));
vi.mock('./editor/document-state', () => ({ activeLayer: () => ({ canvas: {}, id: 1 }) }));
vi.mock('./editor/selection-preview', () => ({ renderOverlay: vi.fn() }));
vi.mock('./editor/viewport-navigation', () => ({ point: vi.fn() }));
vi.mock('./editor/document-capture', () => ({
  documentState: () => ({ width: 20, height: 10, layers: [], activeId: 1, revision: Symbol() }),
}));
vi.mock('./editor/document-restore', () => ({ restore: vi.fn() }));
vi.mock('./editor/project-open', () => ({ refreshHistory: vi.fn() }));
vi.mock('./editor/layer-presentation', () => ({ renderLayers: vi.fn() }));
vi.mock('./editor/document-raster', () => ({ settleOpacity: vi.fn() }));
vi.mock('./editor/shared-layer-actions', () => ({ discardSharedOpacity: vi.fn() }));
vi.mock('./editor/pointer-events', () => ({ cancelNavigation: vi.fn() }));

export function temporaryEditorFixture() {
  vi.clearAllMocks();
  initializeInputState();
  initializePointerState();
  Object.assign(model, { loadingProject: false, opacityTransaction: { pending: null } });
  input.selections = new Set(['rectSelect']);
  input.shapes = new Set(['rect']);
  input.selectionBounds = { x: 0, y: 0, w: 20, h: 10 };
  const commands = {
    access: () => ({ allowed: true, reason: null }),
    begin: vi.fn(() => ({ id: Symbol() })),
    commit: vi.fn<DocumentV2EditorCommands['commit']>(async () => true),
    cancel: vi.fn(),
  } satisfies DocumentV2EditorCommands;
  const access = vi.fn((_tool: string) => ({ allowed: true, reason: null as string | null }));
  Object.assign(shared, {
    sharedEditor: { active: true, access, commands: { document: commands }, flush: vi.fn() },
    sharedPresence: null,
    sharedHold: false,
  });
  const palette = vi.fn(),
    guide = vi.fn(),
    stop = vi.fn();
  Object.assign(ui, {
    propertyPresentation: { setTool: guide },
    toolPalettePort: { update: palette },
    cloneButton: null,
    altKey: 'Alt',
    commandKey: 'Ctrl',
  });
  Object.assign(surfaces, {
    image: { width: 20, height: 10 },
    stage: { setAttribute: vi.fn(), focus: vi.fn() },
    layerBounds: { get: () => null },
    rasterTransforms: { record: () => undefined },
  });
  Object.assign(view, { viewportMotion: { stop } });
  initializeSharedAccess();
  return { access, commands, palette, guide, stop, input, shared };
}
