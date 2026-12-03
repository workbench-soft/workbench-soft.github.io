// Stable row snapshots let React skip unaffected layer rows and thumbnails.
/**
 * @typedef {{id: number, name: string, visible: boolean, locked: boolean, canvas: object, active: boolean, version: number}} LayerRow
 * @typedef {{rows: LayerRow[], activeId: number | null}} LayerState
 */
export function createLayerPresentation() {
  /** @type {LayerState} */
  let state = { rows: [], activeId: null };
  /** @type {Map<number, LayerRow>} */
  let previous = new Map();
  return {
    getState: () => state,
    update(layers, activeId, refreshActive = false) {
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

export function publishLayerPort(target, actions) {
  const presentation = createLayerPresentation();
  const listeners = new Set();
  const port = {
    actions,
    getState: presentation.getState,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  target.addEventListener('paint:request-layer-port', (event) => event.detail?.(port));
  target.dispatchEvent(new Event('paint:layer-port-ready'));
  return {
    update(layers, activeId, refreshActive) {
      if (!presentation.update(layers, activeId, refreshActive)) return;
      for (const listener of listeners) listener(port.getState());
    },
  };
}
