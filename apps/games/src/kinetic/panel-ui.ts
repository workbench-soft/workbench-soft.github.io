import { h, hydrate, render } from 'preact';
import { EditorLayout } from '../components/kinetic/EditorLayout.tsx';
import type { PanelActions } from '../components/kinetic/PanelChrome.tsx';
import { PanelController } from './panel-controller.ts';
import { beginPanelResize, beginPanelSwipe, resizePanelKey } from './panel-input.ts';
import { browserStorage } from './library-preferences.ts';
import type { PanelId } from './panel-model.ts';
import { bindPanelViewport } from './panel-viewport.ts';
import { bindPanelFocus } from './panel-focus.ts';
import { simpleInspectorFor } from './inspector-startup.ts';
import { kineticLang } from './i18n/lang.ts';

let current: PanelController | undefined;
let cancelGesture = () => {};
const focus = (id: string) => document.getElementById(id)?.focus({ preventScroll: true });
export const focusWorkbench = () => focus('board');

export function revealPanel(id: PanelId) {
  cancelGesture();
  current?.show(id);
}

export function closeCompactPanels(focusCanvas = false) {
  if (!current?.model.compact || !current.mobilePanel) return false;
  cancelGesture();
  const id = current.mobilePanel;
  current.close(id);
  focus(focusCanvas ? 'board' : 'toggle-' + id);
  return true;
}

export function mountPanels() {
  const root = document.getElementById('editor-layout');
  if (!root) return;
  let initial = true;
  const url = new URL(location.href);
  const simpleInspector = simpleInspectorFor(url);
  const focused = url.searchParams.get('layout') === 'focus';
  const locale = kineticLang();
  const state = new PanelController(
    () => {
      const tree = h(EditorLayout, { model: state.model, actions, simpleInspector, locale });
      if (initial) {
        initial = false;
        // Hydrate the server defaults first, then apply the device's preferences.
        hydrate(h(EditorLayout, { actions }), root);
      }
      render(tree, root);
    },
    browserStorage(),
    focused,
  );
  current = state;
  const actions: PanelActions = {
    toggle: (id) => {
      cancelGesture();
      state.toggle(id);
      focus(state.model.visible[id] ? id + '-title' : 'toggle-' + id);
    },
    close: (id) => {
      cancelGesture();
      state.close(id);
      focus('toggle-' + id);
    },
    resize: (id, e) => {
      cancelGesture();
      cancelGesture = beginPanelResize(state, id, e);
    },
    resizeKey: (id, e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        actions.toggle(id);
        return;
      }
      if (e.key !== 'Escape') {
        cancelGesture();
        resizePanelKey(state, id, e);
      }
    },
    swipe: (id, e) => {
      cancelGesture();
      cancelGesture = beginPanelSwipe(state, id, e, () => actions.close(id));
    },
  };
  bindPanelViewport(root, state, () => cancelGesture());
  bindPanelFocus(root);
  state.update();
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented || !state.model.compact || !state.mobilePanel) return;
    if (!(event.target as HTMLElement).closest('.editor-panel, #panel-controls')) return;
    event.preventDefault();
    actions.close(state.mobilePanel);
  });
}
