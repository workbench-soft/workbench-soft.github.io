import { useState } from 'react';
import { initialSharedIdentity, sharedRoomIdentity } from '../collaboration/shared-room-input';
import type { SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { SharedIdentityFields } from './SharedIdentityFields';
import { useSharedRoomAction } from './use-shared-room-action';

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
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      aria-busy={pending}
    >
      <label>
        Invitation link
        <textarea
          value={invitation}
          onChange={(event) => setInvitation(event.currentTarget.value)}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={2048}
          required
          disabled={pending}
          placeholder="Paste the Paint invitation link"
        />
      </label>
      <p className="guide">
        Invitations work once and grant the role chosen by the owner. Only invitations for the configured Paint service
        are accepted. Joining keeps your local project ready for your return.
      </p>
      <SharedIdentityFields value={identity} change={setIdentity} disabled={pending} />
      {action.error && (
        <p role="alert" className="paint-form-error">
          {action.error}
        </p>
      )}
      {busy && <p role="status">Joining shared project…</p>}
      <div className="dialog-actions">
        <button type="button" disabled={pending} onClick={close}>
          Cancel
        </button>
        <button type="submit" className="primary" disabled={pending || !user || !invitation.trim()}>
          Join project
        </button>
      </div>
    </form>
  );
}
