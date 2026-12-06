type Props = { isPrivate: boolean; enabled: boolean; onShare: () => void };

export function RoomShare({ isPrivate, enabled, onShare }: Props) {
  const label = isPrivate ? 'Manage invitations' : 'Share room';
  return (
    <button id="share" class="primary" aria-label={label} title={label} disabled={!enabled} onClick={onShare}>
      <span class="expanded-header-label" aria-hidden="true">
        {label}
      </span>
      <span class="compact-header-label" aria-hidden="true">
        {isPrivate ? 'Manage' : 'Share'}
      </span>
    </button>
  );
}
