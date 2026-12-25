import { useState } from 'react';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import type { LayerListState } from './layer-types';
import { resultCopy } from './result-copy';
import { SpokenResult } from './SpokenResult';
import { fill } from './status-text';

/** Position 1 is the top layer, as in the list. */
export function layerPlace({ rows, activeId }: LayerListState) {
  return rows.findIndex((row) => row.id === activeId) + 1;
}

/** Only a new order of the same layers counts, not a layer that was added, removed or picked. */
export function movedPlace(before: LayerListState, after: LayerListState) {
  const known = new Set(before.rows.map((row) => row.id));
  const same = before.rows.length === after.rows.length && after.rows.every((row) => known.has(row.id));
  return same && before.activeId === after.activeId && layerPlace(before) !== layerPlace(after) ? layerPlace(after) : 0;
}

export function LayerOrderResult({ store }: { store: StoreApi<LayerListState> }) {
  const state = useStore(store);
  const [before, setBefore] = useState(state);
  const [result, setResult] = useState('');
  if (before !== state) {
    setBefore(state);
    const place = movedPlace(before, state);
    if (place) setResult(fill(resultCopy().layer, place, state.rows.length));
  }
  return <SpokenResult result={result} />;
}
