import { useRef, useState } from 'react';
import { sharedExpiry } from '../collaboration/shared-room-input';
import type { SharedRoomInvitation } from '../collaboration/shared-room-types';
import { Button } from '@workbench-soft/web-ui/button';

export function SharedInviteLink({ invite }: { invite: SharedRoomInvitation }) {
  const [message, setMessage] = useState('');
  const input = useRef<HTMLInputElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(invite.url);
      setMessage('Invitation copied.');
    } catch {
      input.current?.focus();
      input.current?.select();
      setMessage('Select and copy the invitation link from the field.');
    }
  }
  return (
    <section className="shared-invite-link" aria-label="New invitation">
      <label>
        {invite.role === 'editor' ? 'Editor invitation link' : 'Viewer invitation link'}
        <input
          type="text"
          ref={input}
          value={invite.url}
          readOnly
          autoComplete="off"
          spellCheck={false}
          onFocus={(event) => event.currentTarget.select()}
        />
      </label>
      <p className="guide">Copy this single-use link now. It cannot be shown again after this dialog closes.</p>
      <p className="guide">Expires {sharedExpiry(invite.expiresAt)}.</p>
      <Button variant="secondary" type="button" onClick={() => void copy()}>
        Copy invitation
      </Button>
      <p role="status" aria-live="polite">
        {message}
      </p>
    </section>
  );
}
