import { roomPanelCopy } from './room-panel-copy.ts';

type Props = { isPrivate: boolean; enabled: boolean; onShare: () => void };

export function RoomShare({ isPrivate, enabled, onShare }: Props) {
  const t = roomPanelCopy();
  const label = isPrivate ? t.manageInvitations : t.shareRoom;
  return (
    <button
      id="share"
      class="primary"
      aria-label={label}
      title={label}
      disabled={!enabled}
      onClick={onShare}
      lang={t.lang}
    >
      <span class="expanded-header-label" aria-hidden="true">
        {label}
      </span>
      <svg
        class="compact-header-label"
        aria-hidden="true"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M19 8v6m-3-3h6" />
        <circle cx="9" cy="7" r="4" />
      </svg>
    </button>
  );
}
