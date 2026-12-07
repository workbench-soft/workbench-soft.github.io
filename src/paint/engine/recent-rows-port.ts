import type { RecentEntry, RecentRowsPort, RecentRowsState } from '../ui/recent-projects-types';

export function createRecentRows(
  runAction: RecentRowsPort['runAction'],
  expand: RecentRowsPort['expand'],
  recovery: RecentRowsPort['recovery'],
) {
  let state: RecentRowsState = { entries: [], busy: false, hasMore: false, message: 'Loading recent projects…' };
  const listeners = new Set<(state: RecentRowsState) => void>();
  const port: RecentRowsPort = {
    getState: () => state,
    runAction,
    expand,
    recovery,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  function update(next: RecentRowsState) {
    state = next;
    for (const listener of listeners) listener(state);
  }
  return {
    view: port,
    update(entries: RecentEntry[], hasMore = false) {
      update({ ...state, entries, hasMore });
    },
    setHasMore(hasMore: boolean) {
      if (state.hasMore !== hasMore) update({ ...state, hasMore });
    },
    setMessage(message: string) {
      if (state.message !== message) update({ ...state, message });
    },
    setBusy(busy: boolean) {
      if (state.busy !== busy) update({ ...state, busy });
    },
  };
}
