/**
 * @typedef {{id: string, name?: string, updated: number}} RecentEntry
 * @typedef {{entries: RecentEntry[], busy: boolean}} RecentRowsState
 */
export function publishRecentRows(target, runAction) {
  /** @type {RecentRowsState} */
  let state = { entries: [], busy: false };
  const listeners = new Set();
  const port = {
    getState: () => state,
    runAction,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  function update(next) {
    state = next;
    for (const listener of listeners) listener(state);
  }
  target.addEventListener('paint:request-recent-rows', (event) => event.detail?.(port));
  target.dispatchEvent(new Event('paint:recent-rows-ready'));
  return {
    update(entries) {
      update({ ...state, entries });
    },
    setBusy(busy) {
      if (state.busy !== busy) update({ ...state, busy });
    },
  };
}
