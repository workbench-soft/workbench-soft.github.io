import { vi } from 'vitest';
import { surfaces } from './editor/state-surfaces';
import { shared } from './editor/state-shared';
import { ui } from './editor/state-ui';
import { createPresenceInput } from './engine/shared-presence-input';
import type { EditorStatusId } from './ui/editor-status-types';
import { createEditorStatus } from '../../public/paint/modules/editor-status.js';

class ElementFixture {
  style: Record<string, string> = {};
  dataset: Record<string, string> = {};
  textContent = '';
  ariaLabel: string | null = null;
  checked = false;
  disabled = false;
}
class ButtonFixture extends ElementFixture {}
class CanvasFixture extends ElementFixture {
  width = 960;
  height = 600;
}
class ViewportFixture extends ElementFixture {
  clientWidth = 1200;
  clientHeight = 800;
  getBoundingClientRect() {
    return { left: 100, top: 50 };
  }
}

export function viewportFixtureSurfaces(reducedMotion: boolean) {
  const stage = new ElementFixture();
  const viewport = new ViewportFixture();
  const labels = {
    zoom: new ButtonFixture(),
    dimensions: new ElementFixture(),
    rasterSurface: new ElementFixture(),
    minus: new ButtonFixture(),
    plus: new ButtonFixture(),
    rulersEnabled: new ElementFixture(),
    guidesEnabled: new ElementFixture(),
  };
  const nodes: Record<string, ElementFixture> = labels;
  vi.stubGlobal('HTMLDivElement', ElementFixture);
  vi.stubGlobal('HTMLButtonElement', ButtonFixture);
  vi.stubGlobal('document', { getElementById: (id: string) => nodes[id] ?? null, addEventListener() {} });
  vi.stubGlobal('window', { matchMedia: () => ({ matches: reducedMotion }) });
  vi.stubGlobal('localStorage', { getItem: () => null });
  // DOM doubles implement only the layout and presentation surface this adapter reads.
  surfaces.image = new CanvasFixture() as unknown as HTMLCanvasElement;
  surfaces.stage = stage as unknown as HTMLElement;
  surfaces.viewport = viewport as unknown as HTMLElement;
  surfaces.alignment = {
    rulerElements: { x: surfaces.image, y: surfaces.image },
    rulers() {},
    guides() {},
  };
  surfaces.manualGuides = { add: () => true, clear() {}, values: () => ({ x: [], y: [] }), render() {} };
  ui.viewportCommandPort = { isReactOwned: () => false, setView() {}, destroy() {} };
  ui.editorStatus = createEditorStatus((id: EditorStatusId, value: string) => {
    if (id === 'dimensions') labels.dimensions.textContent = value;
  });
  ui.advancedSettingsPort = {
    getState: () => ({}),
    getValue: (id: string) => nodes[id]?.checked,
    apply() {},
    update() {},
    publish() {},
    subscribe: () => () => {},
  };
  const presence = createPresenceInput(() => surfaces.image);
  shared.sharedPresence = {
    port: {
      getLocal: presence.getLocal,
      subscribe: presence.subscribe,
      clearLocal: presence.clearLocal,
      show() {},
    },
    sample: presence.sample,
    setSelection: presence.setSelection,
    end: presence.end,
    clear: presence.clearLocal,
    refresh() {},
    dispose: presence.dispose,
  };
  return { stage, viewport, labels };
}
