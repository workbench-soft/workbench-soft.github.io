import { sharedExpiry } from '../collaboration/shared-room-input';
import type { SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { SharedRevokeButton } from './SharedRevokeButton';
import { useSharedMembers } from './use-shared-members';
import { SharedRoomActionError } from './SharedRoomFeedback';
import { Button } from '@workbench-soft/web-ui/button';

export function SharedMemberManager({ port, busy }: { port: SharedRoomControlsPort; busy: boolean }) {
  const state = useSharedMembers(port);
  const pending = state.busy || busy;
  return (
    <section aria-label="Project members" aria-busy={pending}>
      <h3>Project members</h3>
      <p className="guide">
        Changing a role ends the member’s current session so they can reconnect with the new role. Revoking access
        disconnects them from this project.
      </p>
      <Button
        variant="secondary"
        type="button"
        data-shared-list-focus=""
        disabled={pending}
        onClick={() => void state.refresh()}
      >
        Refresh members
      </Button>
      {!state.members && !state.error && <p role="status">Loading members…</p>}
      <ul className="shared-room-list">
        {state.members?.map((member) => (
          <li key={member.id}>
            <p>
              <strong>
                {member.role === 'owner' ? 'Owner (you)' : member.role === 'editor' ? 'Editor' : 'Viewer'}
              </strong>{' '}
              · {member.id.slice(0, 8)}
            </p>
            <p className="guide">Access expires {sharedExpiry(member.expiresAt)}</p>
            {member.role !== 'owner' && (
              <div className="shared-project-actions">
                <Button
                  variant="secondary"
                  type="button"
                  disabled={pending}
                  onClick={() => void state.update(member.id, member.role === 'viewer' ? 'editor' : 'viewer')}
                >
                  Make {member.id.slice(0, 8)} {member.role === 'viewer' ? 'an editor' : 'a viewer'}
                </Button>
                <SharedRevokeButton
                  label={`Revoke access for ${member.id.slice(0, 8)}`}
                  confirm="Revoke member access"
                  warning="This member will lose access and need a new invitation to return. Copies they exported cannot be recalled."
                  disabled={pending}
                  run={() => state.revoke(member.id)}
                />
              </div>
            )}
          </li>
        ))}
      </ul>
      <SharedRoomActionError error={state.error} />
    </section>
  );
}
