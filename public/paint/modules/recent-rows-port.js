/**
 * @typedef {{id: string, name?: string, updated: number}} RecentEntry
 * @typedef {{entries: RecentEntry[], busy: boolean, hasMore: boolean, message: string}} RecentRowsState
 */
export function publishRecentRows(target, runAction, expand, recovery) {
  /** @type {RecentRowsState} */
  let state = { entries: [], busy: false, hasMore: false, message: 'Loading recent projects…' };
  const listeners = new Set();
  const port = {
    getState: () => state,
    runAction,
    expand,
    recovery,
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
    subscribe: port.subscribe,
    update(entries, hasMore = false) {
      update({ ...state, entries, hasMore });
    },
    setHasMore(hasMore) {
      if (state.hasMore !== hasMore) update({ ...state, hasMore });
    },
    setMessage(message) {
      if (state.message !== message) update({ ...state, message });
    },
    setBusy(busy) {
      if (state.busy !== busy) update({ ...state, busy });
    },
  };
}
