import { memo } from 'react';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import type { RecentEntry, RecentRowsState } from './recent-projects-types';

const RecentProject = memo(function RecentProject({
  id,
  name = 'Recovered artwork',
  updated,
  busy,
}: RecentEntry & { busy: boolean }) {
  return (
    <li>
      <button
        type="button"
        className="recent-open"
        data-project={id}
        data-action="open"
        aria-label={'Open ' + name}
        aria-disabled={busy}
      >
        <strong>{name}</strong>
        <small>{new Date(updated).toLocaleString()}</small>
      </button>
      <button
        type="button"
        data-project={id}
        data-action="remove"
        aria-label={'Remove ' + name}
        aria-disabled={busy}
      >
        Remove
      </button>
    </li>
  );
});

export function RecentProjects({ store }: { store: StoreApi<RecentRowsState> }) {
  const entries = useStore(store, (state) => state.entries);
  const busy = useStore(store, (state) => state.busy);
  return entries.map((entry) => <RecentProject key={entry.id} {...entry} busy={busy} />);
}
