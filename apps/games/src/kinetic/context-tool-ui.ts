import { h, render } from 'preact';
import { ContextPartTools } from '../components/kinetic/ContextPartTools.tsx';
import type { EditorState } from './state.ts';
import { contextGesture, contextToolModel } from './context-tool-model.ts';
import { goalScreenBounds } from './goal-overlay.ts';
import { contextPosition } from './context-tool-position.ts';
import { contextBlockerBounds, selectedContextBounds } from './context-tool-bounds.ts';
import { selectionActionContext } from './selection-action-context.ts';
import { selectionVersion } from './selection-state.ts';
import { performContextTool } from './context-tool-actions.ts';

type Props = Parameters<typeof ContextPartTools>[0];
type Mount = { host: HTMLElement; key: string; props: Props; selection: number };
type Geometry = NonNullable<ReturnType<typeof selectedContextBounds>>;
type SpatialOptions = { geometry?: Geometry; blocked: () => boolean; rotate: (direction: number) => void };
const mounts = new WeakMap<EditorState, Mount>();

export function clearContextTools(s: EditorState, preserveDock = false) {
  const last = mounts.get(s);
  if (!last) return;
  if (last.host.contains(document.activeElement)) s.board.focus({ preventScroll: true });
  // Keep the dock's height through an active gesture so resize cannot cancel the pointer.
  if (preserveDock && last.props.position === null) {
    if (!last.props.suppressed) {
      last.props = { ...last.props, suppressed: true };
      last.key = '';
      render(h(ContextPartTools, last.props), last.host);
    }
    return;
  }
  mounts.delete(s);
  render(null, last.host);
}

export function updateContextTools(s: EditorState, spatial?: SpatialOptions) {
  const shell = s.board.closest<HTMLElement>('.studio-layout');
  const overlay = document.getElementById('context-part-tools-panel');
  const dock = document.getElementById('context-part-tools-dock');
  if (!overlay || !dock || shell?.dataset.layout !== 'compact' || shell.dataset.openPanel !== 'none')
    return clearContextTools(s);
  if (contextGesture(s) || spatial?.blocked()) return clearContextTools(s, true);
  const model = contextToolModel(s);
  if (!model) return clearContextTools(s);
  const area = { left: 0, top: 0, right: s.width, bottom: s.height };
  const geometry = spatial ? spatial.geometry : selectedContextBounds(s, area);
  const previous = mounts.get(s);
  const selection = selectionVersion(s);
  // Stay docked for this selection; changing the board height must not oscillate the placement.
  const stayDocked = previous?.host === dock && previous.selection === selection;
  const position =
    !stayDocked && geometry
      ? contextPosition(
          area,
          geometry.anchor,
          [...geometry.handles, ...contextBlockerBounds(s), ...(spatial ? [] : goalScreenBounds(s))],
          model.showRotate ? 5 : 3,
        )
      : undefined;
  const host = position ? overlay : dock;
  const expected = selectionActionContext(s);
  const key = JSON.stringify([model, position, expected]);
  if (previous?.host === host && previous.key === key) return;
  if (previous && previous.host !== host) clearContextTools(s);
  const props: Props = {
    model,
    position: position ?? null,
    onAction: (action) => performContextTool(s, action, expected, spatial?.blocked, spatial?.rotate),
  };
  mounts.set(s, { host, key, props, selection });
  render(h(ContextPartTools, props), host);
}

export function bindContextTools(s: EditorState) {
  const observer = new MutationObserver(() => s.invalidate());
  const layout = s.board.closest('.studio-layout');
  if (layout) observer.observe(layout, { attributes: true, attributeFilter: ['data-layout', 'data-open-panel'] });
  const resize = new ResizeObserver(() => s.invalidate());
  for (const node of document.querySelectorAll('.canvas-top, #view-tools, #transport-panel, #part-suggestions'))
    resize.observe(node);
  for (const id of [
    'view-tools',
    'objective-panel',
    'transport-panel',
    'notice-panel',
    'starter-hint-panel',
    'empty-board-hint-panel',
    'victory-panel',
    'run-outcome-panel',
  ]) {
    const panel = document.getElementById(id);
    if (panel)
      observer.observe(panel, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['hidden', 'aria-expanded'],
      });
  }
}
