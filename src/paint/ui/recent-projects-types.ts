export type RecentEntry = { id: string; name?: string; updated: number };
export type RecentRowsState = { entries: RecentEntry[]; busy: boolean };
export type RecentAction = (action: 'open' | 'remove', id: string) => Promise<void>;
export type RecentRowsPort = {
  runAction: RecentAction;
  getState: () => RecentRowsState;
  subscribe: (listener: (state: RecentRowsState) => void) => () => unknown;
};
