import { savedGroupsCopy } from '../../kinetic/saved-groups-copy.ts';
import { selectionSummary } from './edit-tools-copy.ts';

type Props = {
  count: number;
  deleteReason: string;
  groupAction?: 'create' | 'remove';
  groupingEnabled: boolean;
  onDelete: () => void;
  onGroup: () => void;
};

export function GroupContextMenu({ count, deleteReason, groupAction, groupingEnabled, onDelete, onGroup }: Props) {
  const copy = savedGroupsCopy();
  return (
    <div
      id="group-context-menu"
      popover="auto"
      role="menu"
      tabIndex={-1}
      lang={copy.lang}
      aria-label={selectionSummary(count, undefined, copy.lang)}
      onFocusOut={(event) => {
        const menu = event.currentTarget;
        if (event.relatedTarget instanceof Node && menu.contains(event.relatedTarget)) return;
        if (menu.matches(':popover-open')) menu.hidePopover();
      }}
      onKeyDown={(event) => {
        const { key } = event;
        const arrow = key === 'ArrowDown' || key === 'ArrowUp';
        if (!arrow && key !== 'Home' && key !== 'End') return;
        event.preventDefault();
        const items = [...event.currentTarget.querySelectorAll('button')];
        const current = items.indexOf(document.activeElement as HTMLButtonElement);
        const next = (current + (key === 'ArrowUp' ? -1 : 1) + items.length) % items.length;
        items[key === 'Home' ? 0 : key === 'End' ? items.length - 1 : next]?.focus();
      }}
    >
      <button
        type="button"
        role="menuitem"
        tabIndex={-1}
        class="danger"
        aria-disabled={!!deleteReason || undefined}
        title={deleteReason || undefined}
        onClick={onDelete}
      >
        {copy.delete}
      </button>
      {groupAction && (
        <button
          type="button"
          role="menuitem"
          tabIndex={-1}
          aria-disabled={!groupingEnabled || undefined}
          title={groupingEnabled ? undefined : copy.unavailable}
          onClick={onGroup}
        >
          {copy[groupAction]}
        </button>
      )}
    </div>
  );
}
