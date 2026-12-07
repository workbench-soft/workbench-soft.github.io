import { registerPaintPort } from './paint-port-registry.js';
import type { LayerActions, LayerListState, LayerRowState } from '../ui/layer-types';

type LayerInput = Pick<LayerRowState, 'id' | 'name' | 'visible' | 'locked' | 'canvas'>;

// Stable row snapshots let React skip unaffected layer rows and thumbnails.
export function createLayerPresentation() {
  let state: LayerListState = { rows: [], activeId: null };
  let previous = new Map<number, LayerRowState>();
  return {
    getState: () => state,
    update(layers: readonly LayerInput[], activeId: number | null, refreshActive = false, editable = true) {
      const rows = [...layers].reverse().map((item) => {
        const old = previous.get(item.id);
        const active = item.id === activeId;
        const version = (old?.version ?? 0) + Number(Boolean(active && refreshActive));
        if (
          old &&
          old.name === item.name &&
          old.visible === item.visible &&
          old.locked === item.locked &&
          old.canvas === item.canvas &&
          old.active === active &&
          old.editable === editable &&
          old.version === version
        )
          return old;
        return {
          id: item.id,
          name: item.name,
          visible: item.visible,
          locked: item.locked,
          canvas: item.canvas,
          active,
          version,
          editable,
        };
      });
      if (
        state.activeId === activeId &&
        rows.length === state.rows.length &&
        rows.every((row, i) => row === state.rows[i])
      )
        return false;
      previous = new Map(rows.map((row) => [row.id, row]));
      state = { rows, activeId };
      return true;
    },
  };
}

export function publishLayerPort(target: EventTarget, actions: LayerActions, releaseNative = () => {}) {
  const presentation = createLayerPresentation();
  const listeners = new Set<(state: LayerListState) => void>();
  let reactOwned = false;
  const port = {
    actions,
    claimReact() {
      if (reactOwned) return;
      reactOwned = true;
      releaseNative();
    },
    getState: presentation.getState,
    subscribe(listener: (state: LayerListState) => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  registerPaintPort(target, 'layer-port', port);
  return {
    isReactOwned: () => reactOwned,
    update(layers: readonly LayerInput[], activeId: number | null, refreshActive?: boolean, editable?: boolean) {
      if (!presentation.update(layers, activeId, refreshActive, editable)) return;
      for (const listener of listeners) listener(port.getState());
    },
  };
}
