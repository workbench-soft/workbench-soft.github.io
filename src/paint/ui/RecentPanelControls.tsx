import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import type { RecentRowsState } from './recent-projects-types';
import { translate } from './translate';
import { uiText } from './ui-text';

type Store = StoreApi<RecentRowsState>;

export function RecentPanelMessage({ store }: { store: Store }) {
  const message = useStore(store, (state) => state.message);
  return (
    <p id="recentMessage" className="guide" role="status" data-paint-react="">
      {translate(message).text}
    </p>
  );
}

export function RecentPanelMore({ store, expand }: { store: Store; expand: () => void }) {
  const text = uiText().dialog;
  const hasMore = useStore(store, (state) => state.hasMore);
  const busy = useStore(store, (state) => state.busy);
  return (
    <button
      id="recentMore"
      type="button"
      hidden={!hasMore}
      aria-disabled={busy}
      data-paint-react=""
      onClick={() => {
        if (!busy && hasMore) expand();
      }}
    >
      {text.recentMore}
    </button>
  );
}
