type Props = { isPrivate: boolean; enabled: boolean; onShare: () => void };

export function RoomShare({ isPrivate, enabled, onShare }: Props) {
  return (
    <button id="share" class="primary" disabled={!enabled} onClick={onShare}>
      {isPrivate ? 'Manage invitations' : 'Share room'}
    </button>
  );
}
