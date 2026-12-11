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
      <span class="compact-header-label" aria-hidden="true">
        {isPrivate ? t.manage : t.share}
      </span>
    </button>
  );
}
