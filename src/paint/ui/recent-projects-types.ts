export type RecentEntry = { id: string; name?: string; updated: number };
export type RecentRowsState = { entries: RecentEntry[]; busy: boolean };
export type RecentRowsPort = {
  getState: () => RecentRowsState;
  subscribe: (listener: (state: RecentRowsState) => void) => () => unknown;
};
