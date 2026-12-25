import { useState } from 'react';
import { initialSharedIdentity, sharedRoomIdentity } from '../collaboration/shared-room-input';
import type { SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { SharedIdentityFields } from './SharedIdentityFields';
import { useSharedRoomAction } from './use-shared-room-action';
import { SharedRoomActionError } from './SharedRoomFeedback';
import { Button } from '@workbench-soft/web-ui/button';
import { uiText } from './ui-text';

export function JoinProjectForm({
  port,
  busy,
  close,
}: {
  port: SharedRoomControlsPort;
  busy: boolean;
  close: () => void;
}) {
  const [invitation, setInvitation] = useState('');
  const [identity, setIdentity] = useState(initialSharedIdentity);
  const action = useSharedRoomAction();
  const user = sharedRoomIdentity(identity);
  const pending = action.busy || busy;
  async function submit() {
    if (!user || !invitation.trim()) return;
    const result = await action.run(() => port.join(invitation.trim(), user));
    if (result) close();
  }
  const { room } = uiText();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      aria-busy={pending}
    >
      <label>
        {room.link}
        <textarea
          value={invitation}
          onChange={(event) => setInvitation(event.currentTarget.value)}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={2048}
          required
          disabled={pending}
          placeholder={room.linkHint}
        />
      </label>
      <p className="guide">{room.joinGuide}</p>
      <SharedIdentityFields value={identity} change={setIdentity} disabled={pending} />
      <SharedRoomActionError error={action.error} />
      {busy && <p role="status">{room.joining}</p>}
      <div className="dialog-actions">
        <Button variant="secondary" type="button" disabled={pending} onClick={close}>
          {room.cancel}
        </Button>
        <Button variant="primary" type="submit" disabled={pending || !user || !invitation.trim()}>
          {room.joinProject}
        </Button>
      </div>
    </form>
  );
}
