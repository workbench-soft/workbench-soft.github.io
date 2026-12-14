import { h, render } from 'preact';
import { ContextPartTools } from '../components/kinetic/ContextPartTools.tsx';
import type { EditorState } from './state.ts';
import { contextToolModel } from './context-tool-model.ts';
import { contextPosition } from './context-tool-position.ts';
import { contextBlockerBounds, selectedContextBounds } from './context-tool-bounds.ts';
import { selectionActionContext } from './selection-action-context.ts';
import { performContextTool } from './context-tool-actions.ts';

const keys = new WeakMap<EditorState, string>();

export function clearContextTools(s: EditorState) {
  if (!keys.has(s)) return;
  keys.delete(s);
  const host = document.getElementById('context-part-tools-panel');
  if (!host) return;
  if (host.contains(document.activeElement)) s.board.focus({ preventScroll: true });
  render(null, host);
}

export function updateContextTools(s: EditorState) {
  const shell = s.board.closest<HTMLElement>('.studio-layout');
  const host = document.getElementById('context-part-tools-panel');
  if (!host || shell?.dataset.layout !== 'compact' || shell.dataset.openPanel !== 'none')
    return clearContextTools(s);
  const model = contextToolModel(s);
  if (!model) return clearContextTools(s);
  const area = { left: 0, top: 0, right: s.width, bottom: s.height };
  const geometry = selectedContextBounds(s, area);
  if (!geometry) return clearContextTools(s);
  const position = contextPosition(area, geometry.anchor, [...geometry.handles, ...contextBlockerBounds(s)], model.showRotate ? 5 : 3);
  if (!position) return clearContextTools(s);
  const expected = selectionActionContext(s);
  const key = JSON.stringify([model, position, expected]);
  if (keys.get(s) === key) return;
  keys.set(s, key);
  render(h(ContextPartTools, { model, position, onAction: (action) => performContextTool(s, action, expected) }), host);
}

export function bindContextTools(s: EditorState) {
  const observer = new MutationObserver(() => s.invalidate());
  const layout = s.board.closest('.studio-layout');
  if (layout) observer.observe(layout, { attributes: true, attributeFilter: ['data-layout', 'data-open-panel'] });
  for (const id of ['objective-panel', 'transport-panel', 'notice-panel', 'starter-hint-panel', 'run-outcome-panel']) {
    const panel = document.getElementById(id);
    if (panel) observer.observe(panel, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'aria-expanded'] });
  }
}
