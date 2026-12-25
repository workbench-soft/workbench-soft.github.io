import { memo, useLayoutEffect, useRef } from 'react';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import type { RecentAction, RecentEntry, RecentRowsState } from './recent-projects-types';
import { fill, uiText } from './ui-text';

const RecentProject = memo(function RecentProject({
  id,
  name = uiText().dialog.recovered,
  updated,
  busy,
  runAction,
}: RecentEntry & { busy: boolean; runAction: RecentAction }) {
  const text = uiText().dialog;
  const row = useRef<HTMLLIElement>(null);
  useLayoutEffect(() => {
    const element = row.current;
    return () => {
      if (!element?.contains(element.ownerDocument.activeElement)) return;
      const target =
        element.nextElementSibling?.querySelector('button') ||
        element.previousElementSibling?.querySelector('button') ||
        element.ownerDocument.getElementById('recentClose');
      target?.focus();
    };
  }, []);
  return (
    <li ref={row}>
      <button
        type="button"
        className="recent-open"
        data-project={id}
        data-action="open"
        aria-label={fill(text.openNamed, name)}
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
        aria-label={fill(text.removeNamed, name)}
        aria-disabled={busy}
        onClick={() => {
          if (!busy) void runAction('remove', id);
        }}
      >
        {text.remove}
      </button>
    </li>
  );
});

export function RecentProjects({ store, runAction }: { store: StoreApi<RecentRowsState>; runAction: RecentAction }) {
  const text = uiText().dialog;
  const entries = useStore(store, (state) => state.entries);
  const busy = useStore(store, (state) => state.busy);
  return (
    <ul id="recentList" aria-label={text.recentList} aria-busy={busy} data-paint-react="">
      {entries.map((entry) => (
        <RecentProject key={entry.id} {...entry} busy={busy} runAction={runAction} />
      ))}
    </ul>
  );
}
