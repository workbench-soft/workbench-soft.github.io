import { savedGroupsCopy } from '../../kinetic/saved-groups-copy.ts';

type Props = { remove: boolean; editable: boolean; onAction: () => void; onLeave: () => void };

export function GroupContextMenu({ remove, editable, onAction, onLeave }: Props) {
  const copy = savedGroupsCopy();
  return (
    <div id="group-context-menu" popover="auto" role="menu" lang={copy.lang} aria-label={copy.label}>
      <button
        type="button"
        role="menuitem"
        aria-disabled={!editable || undefined}
        aria-description={editable ? undefined : copy.unavailable}
        title={editable ? undefined : copy.unavailable}
        onClick={onAction}
        onBlur={onLeave}
      >
        {remove ? copy.remove : copy.create}
      </button>
    </div>
  );
}
