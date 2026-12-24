import { sharedExpiry } from '../collaboration/shared-room-input';
import type { SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { SharedInviteLink } from './SharedInviteLink';
import { SharedRevokeButton } from './SharedRevokeButton';
import { useSharedInvites } from './use-shared-invites';
import { SharedRoomActionError } from './SharedRoomFeedback';
import { Button } from '@workbench-soft/web-ui/button';

export function SharedInviteManager({ port, busy }: { port: SharedRoomControlsPort; busy: boolean }) {
  const state = useSharedInvites(port);
  const pending = busy || state.busy;
  return (
    <section aria-label="Invitations" aria-busy={pending}>
      <h3>Invite someone</h3>
      <p className="guide">
        Editor links allow drawing and changes. Viewer links allow viewing and export. Each link works once.
      </p>
      <label>
        Invitation expires after
        <select
          value={state.expiry}
          disabled={pending}
          onChange={(event) => state.setExpiry(Number(event.currentTarget.value))}
        >
          <option value={3600}>1 hour</option>
          <option value={86400}>24 hours</option>
          <option value={604800}>7 days</option>
        </select>
      </label>
      <div className="shared-project-actions">
        <Button variant="secondary" type="button" disabled={pending} onClick={() => void state.create('editor')}>
          Create editor invitation
        </Button>
        <Button variant="secondary" type="button" disabled={pending} onClick={() => void state.create('viewer')}>
          Create viewer invitation
        </Button>
      </div>
      {state.created && <SharedInviteLink key={state.created.id} invite={state.created} />}
      <h3>Unused invitations</h3>
      <Button
        variant="secondary"
        type="button"
        data-shared-list-focus=""
        disabled={pending}
        onClick={() => void state.refresh()}
      >
        Refresh invitations
      </Button>
      {state.invites?.length === 0 && <p>No unused invitations.</p>}
      {!state.invites && !state.error && <p role="status">Loading invitations…</p>}
      <ul className="shared-room-list">
        {state.invites?.map((invite) => (
          <li key={invite.id}>
            <p>
              <strong>{invite.role === 'editor' ? 'Editor' : 'Viewer'}</strong> · {invite.id.slice(0, 8)}
            </p>
            <p className="guide">Expires {sharedExpiry(invite.expiresAt)}</p>
            <SharedRevokeButton
              label={`Revoke ${invite.role} invitation ${invite.id.slice(0, 8)}`}
              confirm="Revoke invitation"
              warning="This unused invitation will stop working. People who have already joined keep their access."
              disabled={pending}
              run={() => state.revoke(invite.id)}
            />
          </li>
        ))}
      </ul>
      <SharedRoomActionError error={state.error} />
    </section>
  );
}
