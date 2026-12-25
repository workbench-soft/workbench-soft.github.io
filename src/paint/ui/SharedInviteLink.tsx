import { useRef, useState } from 'react';
import { sharedExpiry } from '../collaboration/shared-room-input';
import type { SharedRoomInvitation } from '../collaboration/shared-room-types';
import { Button } from '@workbench-soft/web-ui/button';
import { translate } from './translate';
import { fill, uiText } from './ui-text';

export function SharedInviteLink({ invite }: { invite: SharedRoomInvitation }) {
  const [message, setMessage] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const { people } = uiText();
  async function copy() {
    try {
      await navigator.clipboard.writeText(invite.url);
      setMessage(people.copied);
    } catch {
      input.current?.focus();
      input.current?.select();
      setMessage(people.copyByHand);
    }
  }
  return (
    <section className="shared-invite-link" aria-label={people.newInvite}>
      <label>
        {invite.role === 'editor' ? people.editorLink : people.viewerLink}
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
      <p className="guide">{people.copyNow}</p>
      <p className="guide">{fill(people.expires, translate(sharedExpiry(invite.expiresAt)).text)}</p>
      <Button variant="secondary" type="button" onClick={() => void copy()}>
        {people.copy}
      </Button>
      <p role="status" aria-live="polite">
        {message}
      </p>
    </section>
  );
}
