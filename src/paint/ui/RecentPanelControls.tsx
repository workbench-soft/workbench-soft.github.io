import { createPortal } from 'react-dom';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import type { RecentRowsState } from './recent-projects-types';

type Props = {
  store: StoreApi<RecentRowsState>;
  expand: () => void;
  messageHost: HTMLElement;
  moreHost: HTMLElement;
};

export function RecentPanelControls({ store, expand, messageHost, moreHost }: Props) {
  const message = useStore(store, (state) => state.message);
  const hasMore = useStore(store, (state) => state.hasMore);
  const busy = useStore(store, (state) => state.busy);
  return (
    <>
      {createPortal(
        <p id="recentMessage" className="guide" role="status" data-paint-react="">
          {message}
        </p>,
        messageHost,
      )}
      {createPortal(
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
          Show more projects
        </button>,
        moreHost,
      )}
    </>
  );
}
