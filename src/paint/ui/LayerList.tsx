import { useMemo } from 'react';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import { LayerRow } from './LayerRow';
import { createLayerDrag } from './layer-drag';
import type { LayerListState, LayerPort } from './layer-types';

export function LayerList({ port, store }: { port: LayerPort; store: StoreApi<LayerListState> }) {
  const rows = useStore(store, (state) => state.rows);
  const drag = useMemo(() => createLayerDrag(port.actions), [port]);
  return rows.map((row) => <LayerRow key={row.id} row={row} actions={port.actions} drag={drag} />);
}
