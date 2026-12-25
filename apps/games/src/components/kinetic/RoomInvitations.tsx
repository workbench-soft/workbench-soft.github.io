import { lazyContent } from './lazy-content.tsx';
import { roomPanelCopy } from './room-panel-copy.ts';

const Controls = lazyContent(async () => (await import('./RoomInvitationControls.tsx')).RoomInvitationControls);

/** The heading is there at once, so Share can open it; the controls load after the owner joins. */
export function RoomInvitations({ room }: { room: string }) {
  const t = roomPanelCopy();
  return (
    <details id="private-invitations" lang={t.lang}>
      <summary>{t.title}</summary>
      <Controls.Content room={room} />
    </details>
  );
}
