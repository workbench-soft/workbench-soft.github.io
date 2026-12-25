import { sharedExpiry } from '../collaboration/shared-room-input';
import type { SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { SharedRevokeButton } from './SharedRevokeButton';
import { useSharedMembers } from './use-shared-members';
import { SharedRoomActionError } from './SharedRoomFeedback';
import { Button } from '@workbench-soft/web-ui/button';
import { translate } from './translate';
import { fill, uiText } from './ui-text';

export function SharedMemberManager({ port, busy }: { port: SharedRoomControlsPort; busy: boolean }) {
  const state = useSharedMembers(port);
  const pending = state.busy || busy;
  const { people } = uiText();
  return (
    <section aria-label={people.members} aria-busy={pending}>
      <h3>{people.members}</h3>
      <p className="guide">{people.membersHelp}</p>
      <Button
        variant="secondary"
        type="button"
        data-shared-list-focus=""
        disabled={pending}
        onClick={() => void state.refresh()}
      >
        {people.refreshMembers}
      </Button>
      {!state.members && !state.error && <p role="status">{people.loadingMembers}</p>}
      <ul className="shared-room-list">
        {state.members?.map((member) => (
          <li key={member.id}>
            <p>
              <strong>
                {member.role === 'owner' ? people.ownerYou : member.role === 'editor' ? people.editor : people.viewer}
              </strong>{' '}
              · {member.id.slice(0, 8)}
            </p>
            <p className="guide">{fill(people.accessExpires, translate(sharedExpiry(member.expiresAt)).text)}</p>
            {member.role !== 'owner' && (
              <div className="shared-project-actions">
                <Button
                  variant="secondary"
                  type="button"
                  disabled={pending}
                  onClick={() => void state.update(member.id, member.role === 'viewer' ? 'editor' : 'viewer')}
                >
                  {fill(member.role === 'viewer' ? people.makeEditor : people.makeViewer, member.id.slice(0, 8))}
                </Button>
                <SharedRevokeButton
                  label={fill(people.revokeNamed, member.id.slice(0, 8))}
                  confirm={people.revoke}
                  warning={people.revokeHelp}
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
