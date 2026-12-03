import { memo } from 'react';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import type { RecentAction, RecentEntry, RecentRowsState } from './recent-projects-types';

const RecentProject = memo(function RecentProject({
  id,
  name = 'Recovered artwork',
  updated,
  busy,
  runAction,
}: RecentEntry & { busy: boolean; runAction: RecentAction }) {
  return (
    <li>
      <button
        type="button"
        className="recent-open"
        data-project={id}
        data-action="open"
        aria-label={'Open ' + name}
        aria-disabled={busy}
        onClick={() => {
          if (!busy) void runAction('open', id);
        }}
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
        onClick={() => {
          if (!busy) void runAction('remove', id);
        }}
      >
        Remove
      </button>
    </li>
  );
});

export function RecentProjects({ store, runAction }: { store: StoreApi<RecentRowsState>; runAction: RecentAction }) {
  const entries = useStore(store, (state) => state.entries);
  const busy = useStore(store, (state) => state.busy);
  return (
    <ul id="recentList" aria-label="Recent projects" aria-busy={busy} data-paint-react="">
      {entries.map((entry) => (
        <RecentProject key={entry.id} {...entry} busy={busy} runAction={runAction} />
      ))}
    </ul>
  );
}
