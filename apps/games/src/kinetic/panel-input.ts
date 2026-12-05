import type { PanelController } from './panel-controller.ts';
import type { PanelId } from './panel-model.ts';
import { resizePanel } from './panel-layout.ts';
import { panelResizeKey, panelSwipeCloses } from './panel-gestures.ts';
import { trackPanelPointer } from './panel-pointer-track.ts';

export function resizePanelKey(state: PanelController, id: PanelId, event: KeyboardEvent) {
  if (state.model.compact) return;
  const view = state.model;
  const next = panelResizeKey(id, event.key, view.widths[id], view.limits[id], event.shiftKey);
  if (next === null) return;
  event.preventDefault();
  state.preferences = resizePanel(state.preferences, id, next, state.width);
  state.update(true);
}

export function beginPanelResize(state: PanelController, id: PanelId, event: PointerEvent) {
  if (state.model.compact || event.button !== 0) return () => {};
  event.preventDefault();
  (event.currentTarget as HTMLElement).focus({ preventScroll: true });
  const saved = state.preferences;
  const width = state.model.widths[id];
  const x = event.clientX;
  state.resizing = id;
  state.update();
  return trackPanelPointer(event, {
    move: (e) => {
      state.preferences = resizePanel(saved, id, width + (e.clientX - x) * (id === 'library' ? 1 : -1), state.width);
      state.update();
    },
    end: () => {
      state.resizing = null;
      state.update(true);
    },
    cancel: () => {
      state.preferences = saved;
      state.resizing = null;
      state.update();
    },
  });
}

export function beginPanelSwipe(state: PanelController, id: PanelId, event: PointerEvent, close: () => void) {
  if (!state.model.compact || event.button !== 0) return () => {};
  event.preventDefault();
  const start = { x: event.clientX, y: event.clientY };
  state.swiping = id;
  return trackPanelPointer(event, {
    move: (e) => {
      state.offset = Math.min(200, Math.max(0, e.clientY - start.y));
      state.update();
    },
    end: (e) => {
      state.offset = 0;
      state.swiping = null;
      if (panelSwipeCloses(start, { x: e.clientX, y: e.clientY })) close();
      else state.update();
    },
    cancel: () => {
      state.offset = 0;
      state.swiping = null;
      state.update();
    },
  });
}
